import { FREE_DOORS_PER_VISITOR } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { getTodayInTimezone, isDoorUnlocked, sha256Hex } from "@/lib/security";
import { getVisitorStarState } from "@/lib/stars";

interface EventRow {
  id: string;
  code: string;
  scene: string;
  owner_name: string;
  theme: string;
  mode: number;
  start_date: string;
  timezone: string;
  deleted_at: string | null;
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
  visitor_token_hash: string;
  created_at: string;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const db = await getDb();

    const event = await db
      .prepare(
        `SELECT id, code, scene, owner_name, theme, mode, start_date, timezone, deleted_at
         FROM events WHERE code = ?`
      )
      .bind(code)
      .first<EventRow>();

    if (!event || event.deleted_at) {
      return Response.json({ error: "Surprise page not found." }, { status: 404 });
    }

    const visitorToken = request.headers.get("x-visitor-token")?.trim() || "";
    const visitorHash = visitorToken ? await sha256Hex(`visitor:${visitorToken}`) : "";

    const doorsRes = await db
      .prepare(
        `SELECT id, day_number, unlock_date, opened_at
         FROM doors WHERE event_id = ? ORDER BY day_number ASC`
      )
      .bind(event.id)
      .all<DoorRow>();

    const msgsRes = await db
      .prepare(
        `SELECT id, day_number, sender_name, is_anonymous, body, sticker, wrap_type, visitor_token_hash, created_at
         FROM messages WHERE event_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`
      )
      .bind(event.id)
      .all<MessageRow>();

    const msgByDay = new Map<number, MessageRow>();
    let visitorUsedCount = 0;

    for (const m of msgsRes.results) {
      if (!msgByDay.has(m.day_number)) msgByDay.set(m.day_number, m);
      if (visitorHash && m.visitor_token_hash === visitorHash) {
        visitorUsedCount++;
      }
    }

    const doors = doorsRes.results.map((d) => {
      const msg = msgByDay.get(d.day_number);
      const unlocked = isDoorUnlocked(d.unlock_date, event.timezone);
      const isMine = Boolean(msg && visitorHash && msg.visitor_token_hash === visitorHash);

      return {
        dayNumber: d.day_number,
        unlockDate: d.unlock_date,
        unlocked,
        filled: Boolean(msg),
        opened: Boolean(d.opened_at),
        senderDisplayName: msg ? (msg.is_anonymous ? "Anonymous" : msg.sender_name) : null,
        sticker: msg?.sticker || null,
        wrapType: msg?.wrap_type || null,
        ownMessage: isMine && msg ? { id: msg.id, body: msg.body, createdAt: msg.created_at } : null,
      };
    });

    // For Birthday Wish Wall: return anonymized list of contributors + own messages only (never leak other friends' wishes!)
    const wallContributors =
      event.scene === "birthday_wall"
        ? msgsRes.results.map((m) => {
            const isMine = Boolean(visitorHash && m.visitor_token_hash === visitorHash);
            return {
              id: m.id,
              senderDisplayName: m.is_anonymous ? "Anonymous" : m.sender_name,
              sticker: m.sticker,
              createdAt: m.created_at,
              ownBody: isMine ? m.body : null,
            };
          })
        : [];

    const goldenRow = await db
      .prepare(
        `SELECT id FROM product_entitlements
         WHERE event_id = ? AND product_id = 'upgrade_golden_calendar' AND entitlement_status = 'active'
         LIMIT 1`
      )
      .bind(event.code)
      .first<{ id: string }>();

    const starState = await getVisitorStarState(db, visitorHash);
    const todayInTz = getTodayInTimezone(event.timezone);

    return Response.json({
      code: event.code,
      scene: event.scene,
      ownerName: event.owner_name,
      theme: event.theme,
      mode: event.mode,
      startDate: event.start_date,
      timezone: event.timezone,
      todayInTz,
      isGolden: Boolean(goldenRow),
      freeStarsBalance: starState.balance,
      canClaimWelcome: starState.canClaimWelcome,
      filledCount: msgsRes.results.length,
      totalDoors: event.mode,
      visitorUsedCount,
      visitorLimit: FREE_DOORS_PER_VISITOR,
      doors,
      wallContributors,
    });
  } catch (err) {
    console.error("Get public event failed:", err);
    return Response.json({ error: "Could not load surprise page." }, { status: 500 });
  }
}
