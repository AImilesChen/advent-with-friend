import { FREE_DOORS_PER_VISITOR, MAX_MESSAGE_LENGTH, STICKERS } from "@/lib/constants";
import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, sanitizePlainText, sha256Hex } from "@/lib/security";

const VALID_STICKERS = new Set<string>(STICKERS.map((s) => s.id));

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const payload = (await request.json()) as {
      dayNumber?: number;
      senderName?: string;
      isAnonymous?: boolean;
      body?: string;
      sticker?: string;
      wrapType?: string;
      visitorToken?: string;
      replyEventCode?: string;
    };

    const isAnonymous = Boolean(payload.isAnonymous);
    const senderName = isAnonymous
      ? "Anonymous"
      : sanitizePlainText(payload.senderName || "", 40);

    if (!isAnonymous && !senderName) {
      return Response.json(
        { error: "Please enter your name or toggle anonymous." },
        { status: 400 }
      );
    }

    const messageBody = sanitizePlainText(payload.body || "", MAX_MESSAGE_LENGTH);
    if (!messageBody) {
      return Response.json(
        { error: "Please write a message before sealing." },
        { status: 400 }
      );
    }

    const visitorToken = (payload.visitorToken || "").trim();
    if (visitorToken.length < 8) {
      return Response.json({ error: "Missing visitor session. Please refresh." }, { status: 400 });
    }

    const db = await getDb();

    const event = await db
      .prepare(`SELECT id, scene, mode, deleted_at FROM events WHERE code = ?`)
      .bind(code)
      .first<{ id: string; scene: string; mode: number; deleted_at: string | null }>();

    if (!event || event.deleted_at) {
      return Response.json({ error: "Surprise page not found." }, { status: 404 });
    }

    const dayNumber = event.scene === "birthday_wall" ? 1 : Number(payload.dayNumber);
    if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > event.mode) {
      return Response.json({ error: "Please pick a valid door." }, { status: 400 });
    }

    // Rate limit per IP
    const ipHash = await sha256Hex(`msg:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "send_message", 20, 60);
    if (!allowed) {
      return Response.json(
        { error: "Too many notes submitted recently. Please wait a moment." },
        { status: 429 }
      );
    }

    const door = await db
      .prepare(`SELECT id FROM doors WHERE event_id = ? AND day_number = ?`)
      .bind(event.id, dayNumber)
      .first<{ id: string }>();

    if (!door) {
      return Response.json({ error: "Door not found." }, { status: 404 });
    }

    // Prevent overwriting an already filled door on calendar/countdown scenes (Birthday Wish Wall allows multiple wishes)
    if (event.scene !== "birthday_wall") {
      const existing = await db
        .prepare(
          `SELECT id FROM messages WHERE event_id = ? AND day_number = ? AND deleted_at IS NULL`
        )
        .bind(event.id, dayNumber)
        .first<{ id: string }>();

      if (existing) {
        return Response.json(
          { error: "This door has already been filled. Pick another open door." },
          { status: 409 }
        );
      }
    }

    // Enforce max 3 free doors per visitor per calendar (PRD 4.4)
    const visitorHash = await sha256Hex(`visitor:${visitorToken}`);
    const usedRow = await db
      .prepare(
        `SELECT COUNT(*) as cnt FROM messages
         WHERE event_id = ? AND visitor_token_hash = ? AND deleted_at IS NULL`
      )
      .bind(event.id, visitorHash)
      .first<{ cnt: number }>();

    if ((usedRow?.cnt || 0) >= FREE_DOORS_PER_VISITOR) {
      return Response.json(
        { error: "You've reached the 3 free doors limit for this calendar." },
        { status: 403 }
      );
    }

    const sticker = VALID_STICKERS.has(payload.sticker || "") ? payload.sticker! : "heart";
    // Phase 1A only allows Classic (Free) wrap; paid wraps unlock in Phase 2 Stripe integration
    const wrapType = "classic";
    const replyEventCode =
      !isAnonymous && payload.replyEventCode && /^[a-z0-9]{6,16}$/i.test(payload.replyEventCode.trim())
        ? payload.replyEventCode.trim()
        : null;

    const messageId = `msg_${crypto.randomUUID()}`;
    await db
      .prepare(
        `INSERT INTO messages
          (id, event_id, door_id, day_number, sender_name, is_anonymous, body, sticker, wrap_type, visitor_token_hash, reply_event_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        messageId,
        event.id,
        door.id,
        dayNumber,
        senderName,
        isAnonymous ? 1 : 0,
        messageBody,
        sticker,
        wrapType,
        visitorHash,
        replyEventCode
      )
      .run();

    return Response.json(
      {
        id: messageId,
        dayNumber,
        senderDisplayName: isAnonymous ? "Anonymous" : senderName,
        sticker,
        wrapType,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Send message failed:", err);
    return Response.json(
      { error: "Couldn't send your note right now. Your draft is safe—please tap retry." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const payload = (await request.json()) as { messageId?: string; visitorToken?: string };
    if (!payload.messageId || !payload.visitorToken) {
      return Response.json({ error: "Missing messageId or visitorToken." }, { status: 400 });
    }

    const db = await getDb();
    const event = await db
      .prepare(`SELECT id FROM events WHERE code = ? AND deleted_at IS NULL`)
      .bind(code)
      .first<{ id: string }>();

    if (!event) {
      return Response.json({ error: "Calendar not found." }, { status: 404 });
    }

    const visitorHash = await sha256Hex(`visitor:${payload.visitorToken.trim()}`);
    const res = await db
      .prepare(
        `UPDATE messages SET deleted_at = datetime('now')
         WHERE id = ? AND event_id = ? AND visitor_token_hash = ? AND deleted_at IS NULL`
      )
      .bind(payload.messageId, event.id, visitorHash)
      .run();

    if (!res.meta.changes) {
      return Response.json({ error: "Note not found or not authorized." }, { status: 404 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Delete own message failed:", err);
    return Response.json({ error: "Could not delete note." }, { status: 500 });
  }
}
