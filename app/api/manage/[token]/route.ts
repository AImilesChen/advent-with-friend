import { getDb } from "@/lib/db";
import {
  generateFriendlyPasscode,
  getTodayInTimezone,
  isDoorUnlocked,
  sanitizePlainText,
  sha256Hex,
} from "@/lib/security";
import { awardFreeStars } from "@/lib/stars";

interface CredEventRow {
  id: string;
  code: string;
  scene: string;
  owner_name: string;
  theme: string;
  mode: number;
  start_date: string;
  timezone: string;
  deleted_at: string | null;
  pin_hash: string | null;
  owner_passcode: string | null;
}

interface DoorRow {
  id: string;
  day_number: number;
  unlock_date: string;
  opened_at: string | null;
}

interface MessageRow {
  id: string;
  day_number: number;
  sender_name: string;
  is_anonymous: number;
  body: string;
  sticker: string;
  wrap_type: string;
  reply_event_code: string | null;
  created_at: string;
}

async function resolveOrganizerEvent(token: string) {
  const db = await getDb();
  const tokenHash = await sha256Hex(token);
  let row = await db
    .prepare(
      `SELECT e.id, e.code, e.scene, e.owner_name, e.theme, e.mode, e.start_date, e.timezone, e.deleted_at, c.pin_hash, c.owner_passcode
       FROM event_credentials c
       JOIN events e ON e.id = c.event_id
       WHERE c.manager_token_hash = ?`
    )
    .bind(tokenHash)
    .first<CredEventRow>();

  if (!row) {
    row = await db
      .prepare(
        `SELECT e.id, e.code, e.scene, e.owner_name, e.theme, e.mode, e.start_date, e.timezone, e.deleted_at, c.pin_hash, c.owner_passcode
         FROM event_recovery_tokens r
         JOIN events e ON e.id = r.event_id
         JOIN event_credentials c ON c.event_id = e.id
         WHERE r.token_hash = ?`
      )
      .bind(tokenHash)
      .first<CredEventRow>();
  }

  return { db, row };
}

async function verifyPin(row: CredEventRow, pinHeader: string | null): Promise<boolean> {
  if (!row.pin_hash) return true;
  if (!pinHeader) return false;
  const candidate = await sha256Hex(`pin:${row.id}:${pinHeader.trim()}`);
  return candidate === row.pin_hash;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const { db, row } = await resolveOrganizerEvent(token);

    if (!row || row.deleted_at) {
      return Response.json({ error: "Manager link not found or expired." }, { status: 404 });
    }

    const pinOk = await verifyPin(row, request.headers.get("x-organizer-pin"));
    if (!pinOk) {
      return Response.json(
        { requiresPin: true, ownerName: row.owner_name, mode: row.mode },
        { status: 401 }
      );
    }

    const doorsRes = await db
      .prepare(
        `SELECT id, day_number, unlock_date, opened_at
         FROM doors WHERE event_id = ? ORDER BY day_number ASC`
      )
      .bind(row.id)
      .all<DoorRow>();

    const msgsRes = await db
      .prepare(
        `SELECT id, day_number, sender_name, is_anonymous, body, sticker, wrap_type, reply_event_code, created_at
         FROM messages WHERE event_id = ? AND deleted_at IS NULL`
      )
      .bind(row.id)
      .all<MessageRow>();

    const msgByDay = new Map<number, MessageRow>();
    for (const m of msgsRes.results) {
      msgByDay.set(m.day_number, m);
    }

    const todayInTz = getTodayInTimezone(row.timezone);
    let readyCount = 0;
    let openedCount = 0;
    let nextUnlockDate: string | null = null;

    const doors = doorsRes.results.map((d) => {
      const msg = msgByDay.get(d.day_number);
      const unlocked = isDoorUnlocked(d.unlock_date, row.timezone);
      const filled = Boolean(msg);
      const opened = Boolean(d.opened_at);

      if (unlocked && filled && !opened) readyCount++;
      if (opened) openedCount++;
      if (!unlocked && !nextUnlockDate) nextUnlockDate = d.unlock_date;

      // STRICT SERVER-SIDE PRIVACY (PRD 4.5): Never send body before unlock_date!
      return {
        dayNumber: d.day_number,
        unlockDate: d.unlock_date,
        unlocked,
        filled,
        opened,
        openedAt: d.opened_at,
        senderDisplayName: msg ? (msg.is_anonymous ? "Anonymous" : msg.sender_name) : null,
        sticker: msg?.sticker || null,
        wrapType: msg?.wrap_type || null,
        message:
          unlocked && msg
            ? {
                id: msg.id,
                body: msg.body,
                isAnonymous: Boolean(msg.is_anonymous),
                replyEventCode: msg.is_anonymous ? null : msg.reply_event_code,
                createdAt: msg.created_at,
              }
            : null,
      };
    });

    const wallUnlocked =
      row.scene === "birthday_wall" && doorsRes.results[0]
        ? isDoorUnlocked(doorsRes.results[0].unlock_date, row.timezone)
        : false;

    const wallWishes =
      row.scene === "birthday_wall"
        ? msgsRes.results.map((m) => ({
            id: m.id,
            senderDisplayName: m.is_anonymous ? "Anonymous" : m.sender_name,
            sticker: m.sticker,
            createdAt: m.created_at,
            // STRICT SERVER-SIDE PRIVACY: Never leak wish body before birthday reveal date!
            body: wallUnlocked ? m.body : null,
            isAnonymous: Boolean(m.is_anonymous),
            replyEventCode: m.is_anonymous ? null : m.reply_event_code,
          }))
        : [];

    const goldenRow = await db
      .prepare(
        `SELECT id FROM product_entitlements
         WHERE event_id = ? AND product_id = 'upgrade_golden_calendar' AND entitlement_status = 'active'
         LIMIT 1`
      )
      .bind(row.code)
      .first<{ id: string }>();

    let ownerPasscode = row.owner_passcode;
    if (!ownerPasscode) {
      ownerPasscode = generateFriendlyPasscode();
      await db
        .prepare(`UPDATE event_credentials SET owner_passcode = ? WHERE event_id = ?`)
        .bind(ownerPasscode, row.id)
        .run();
    }

    return Response.json({
      code: row.code,
      scene: row.scene,
      ownerName: row.owner_name,
      theme: row.theme,
      mode: row.mode,
      startDate: row.start_date,
      timezone: row.timezone,
      todayInTz,
      hasPin: Boolean(row.pin_hash),
      ownerPasscode,
      isGolden: Boolean(goldenRow),
      wallUnlocked,
      wallWishes,
      progress: {
        totalDoors: row.mode,
        filledCount: msgsRes.results.length,
        emptyCount: Math.max(0, row.mode - msgsRes.results.length),
        readyCount,
        openedCount,
        nextUnlockDate,
      },
      doors,
    });
  } catch (err) {
    console.error("Get organizer dashboard failed:", err);
    return Response.json({ error: "Could not load your calendar." }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const { db, row } = await resolveOrganizerEvent(token);

    if (!row || row.deleted_at) {
      return Response.json({ error: "Manager link not found." }, { status: 404 });
    }

    const pinOk = await verifyPin(row, request.headers.get("x-organizer-pin"));
    if (!pinOk) {
      return Response.json({ error: "Incorrect organizer PIN." }, { status: 401 });
    }

    const body = (await request.json()) as {
      action?: "open" | "delete_message" | "delete_event" | "set_passcode";
      dayNumber?: number;
      messageId?: string;
      passcode?: string;
    };

    if (body.action === "open") {
      const dayNumber = Number(body.dayNumber);
      const door = await db
        .prepare(`SELECT id, unlock_date, opened_at FROM doors WHERE event_id = ? AND day_number = ?`)
        .bind(row.id, dayNumber)
        .first<DoorRow>();

      if (!door) {
        return Response.json({ error: "Door not found." }, { status: 404 });
      }
      if (!isDoorUnlocked(door.unlock_date, row.timezone)) {
        return Response.json(
          { error: `This door unlocks on ${door.unlock_date} at midnight (${row.timezone}). No peeking!` },
          { status: 403 }
        );
      }

      let starsAwarded = 0;
      if (!door.opened_at) {
        await db
          .prepare(`UPDATE doors SET opened_at = datetime('now') WHERE id = ?`)
          .bind(door.id)
          .run();
        const visitorTok = request.headers.get("x-visitor-token")?.trim();
        if (visitorTok && visitorTok.length >= 8) {
          const vh = await sha256Hex(`visitor:${visitorTok}`);
          const rew = await awardFreeStars(db, vh, 1);
          starsAwarded = rew.awarded;
        }
      }
      return Response.json({ ok: true, dayNumber, starsAwarded });
    }

    if (body.action === "delete_message" && body.messageId) {
      await db
        .prepare(
          `UPDATE messages SET deleted_at = datetime('now') WHERE id = ? AND event_id = ?`
        )
        .bind(body.messageId, row.id)
        .run();
      return Response.json({ ok: true });
    }

    if (body.action === "set_passcode") {
      const cleanPass = sanitizePlainText(body.passcode || "", 32).trim();
      if (cleanPass.length < 4) {
        return Response.json(
          { error: "Owner password must be at least 4 characters." },
          { status: 400 }
        );
      }
      await db
        .prepare(`UPDATE event_credentials SET owner_passcode = ? WHERE event_id = ?`)
        .bind(cleanPass, row.id)
        .run();
      return Response.json({ ok: true, ownerPasscode: cleanPass });
    }

    if (body.action === "delete_event") {
      await db
        .prepare(`UPDATE events SET deleted_at = datetime('now') WHERE id = ?`)
        .bind(row.id)
        .run();
      return Response.json({ ok: true });
    }

    return Response.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Organizer action failed:", err);
    return Response.json({ error: "Action failed. Please retry." }, { status: 500 });
  }
}
