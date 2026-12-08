import { verifyBuyerSessionFromRequest, WRAP_COSTS } from "@/lib/commerce";
import { FREE_DOORS_PER_VISITOR, MAX_MESSAGE_LENGTH, STICKERS } from "@/lib/constants";
import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, sanitizePlainText, sha256Hex } from "@/lib/security";
import { awardFreeStars, getVisitorFreeStars } from "@/lib/stars";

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
    const requestedWrap =
      payload.wrapType && Object.prototype.hasOwnProperty.call(WRAP_COSTS, payload.wrapType)
        ? payload.wrapType
        : "classic";
    const starCost = WRAP_COSTS[requestedWrap] || 0;

    // Atomic Stars deduction for paid wraps (supports paid buyer balance OR earned free Stars!)
    let buyerIdForRefund: string | null = null;
    let deductedFromFree = false;
    if (starCost > 0) {
      const buyer = await verifyBuyerSessionFromRequest(request);
      let deducted = false;

      if (buyer) {
        const deduct = await db
          .prepare(
            `UPDATE point_accounts
             SET balance = balance - ?, updated_at = datetime('now')
             WHERE buyer_id = ? AND balance >= ?`
          )
          .bind(starCost, buyer.buyerId, starCost)
          .run();
        if (deduct.meta.changes) {
          deducted = true;
          buyerIdForRefund = buyer.buyerId;
        }
      }

      if (!deducted) {
        const freeDeduct = await db
          .prepare(
            `UPDATE visitor_star_accounts
             SET balance = balance - ?, updated_at = datetime('now')
             WHERE visitor_token_hash = ? AND balance >= ?`
          )
          .bind(starCost, visitorHash, starCost)
          .run();
        if (freeDeduct.meta.changes) {
          deducted = true;
          deductedFromFree = true;
        }
      }

      if (!deducted) {
        const freeBal = await getVisitorFreeStars(db, visitorHash);
        let paidBal = 0;
        if (buyer) {
          const acct = await db
            .prepare(`SELECT balance FROM point_accounts WHERE buyer_id = ?`)
            .bind(buyer.buyerId)
            .first<{ balance: number }>();
          paidBal = acct?.balance || 0;
        }
        const totalBal = Math.max(freeBal, paidBal);
        return Response.json(
          {
            error: `You need ${Math.max(1, starCost - totalBal)} more Stars for this wrap. Your draft is saved—top up Stars or switch to Classic (Free).`,
            code: "INSUFFICIENT_STARS",
            requiredStars: starCost,
            currentStars: totalBal,
          },
          { status: 402 }
        );
      }
    }

    const wrapType = requestedWrap;
    const replyEventCode =
      !isAnonymous && payload.replyEventCode && /^[a-z0-9]{6,16}$/i.test(payload.replyEventCode.trim())
        ? payload.replyEventCode.trim()
        : null;

    const messageId = `msg_${crypto.randomUUID()}`;
    try {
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

      if (buyerIdForRefund && starCost > 0) {
        await db
          .prepare(
            `INSERT INTO point_transactions (id, buyer_id, type, amount, reason, reference_id)
             VALUES (?, ?, 'consume', ?, ?, ?)`
          )
          .bind(
            `ptx_${crypto.randomUUID()}`,
            buyerIdForRefund,
            -starCost,
            `wrap:${wrapType}`,
            messageId
          )
          .run();
      }
    } catch (insertErr) {
      // Refund Stars immediately if message insert fails
      if (buyerIdForRefund && starCost > 0) {
        await db
          .prepare(
            `UPDATE point_accounts SET balance = balance + ?, updated_at = datetime('now') WHERE buyer_id = ?`
          )
          .bind(starCost, buyerIdForRefund)
          .run();
      }
      if (deductedFromFree && starCost > 0) {
        await db
          .prepare(
            `UPDATE visitor_star_accounts SET balance = balance + ?, updated_at = datetime('now') WHERE visitor_token_hash = ?`
          )
          .bind(starCost, visitorHash)
          .run();
      }
      throw insertErr;
    }

    // PRD 8.3: Award +1 free Star for leaving a note (capped daily=3, lifetime=12)
    const reward = await awardFreeStars(db, visitorHash, 1);

    return Response.json(
      {
        id: messageId,
        dayNumber,
        senderDisplayName: isAnonymous ? "Anonymous" : senderName,
        sticker,
        wrapType,
        starsAwarded: reward.awarded,
        freeStarsBalance: reward.balance,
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
