import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, randomCode, randomSecretToken, sanitizePlainText, sha256Hex } from "@/lib/security";

const VALID_CATEGORIES = new Set([
  "General Support",
  "Calendar Recovery",
  "Account & Access",
  "Payment Issues",
  "Refund Requests",
  "Privacy & Data Deletion",
  "Technical Problems",
  "Purchase Recovery",
  "Other",
]);

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      name?: string;
      email?: string;
      category?: string;
      subject?: string;
      message?: string;
      orderId?: string;
      eventCode?: string;
      honeypot?: string;
    };

    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      return Response.json({ error: "Invalid submission." }, { status: 400 });
    }

    const name = sanitizePlainText(payload.name || "", 60);
    const email = sanitizePlainText(payload.email || "", 120);
    const subject = sanitizePlainText(payload.subject || "", 120);
    const message = sanitizePlainText(payload.message || "", 2000);

    if (!name) return Response.json({ error: "Please enter your name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!subject) return Response.json({ error: "Please enter a subject." }, { status: 400 });
    if (message.length < 5) {
      return Response.json({ error: "Please describe your request." }, { status: 400 });
    }

    const category = VALID_CATEGORIES.has(payload.category || "")
      ? payload.category!
      : "General Support";
    const orderId = sanitizePlainText(payload.orderId || "", 64) || null;
    const eventCode = sanitizePlainText(payload.eventCode || "", 32) || null;

    const db = await getDb();
    const ipHash = await sha256Hex(`ticket:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "support_ticket", 5, 60);
    if (!allowed) {
      return Response.json(
        { error: "Too many support tickets submitted recently. Please try again later." },
        { status: 429 }
      );
    }

    const ticketId = `tkt_${crypto.randomUUID()}`;
    const ticketNumber = `SUP-${randomCode(6).toUpperCase()}`;
    const accessToken = randomSecretToken(24);
    const accessTokenHash = await sha256Hex(accessToken);

    await db
      .prepare(
        `INSERT INTO support_tickets
          (id, ticket_number, access_token_hash, name, email, category, subject, order_id, event_code, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open')`
      )
      .bind(ticketId, ticketNumber, accessTokenHash, name, email, category, subject, orderId, eventCode)
      .run();

    await db
      .prepare(
        `INSERT INTO support_messages (id, ticket_id, sender_role, body) VALUES (?, ?, 'user', ?)`
      )
      .bind(`tmsg_${crypto.randomUUID()}`, ticketId, message)
      .run();

    return Response.json(
      {
        id: ticketId,
        ticketNumber,
        accessToken,
        ticketPath: `/support/tickets/${ticketNumber}?token=${accessToken}`,
        status: "Open",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create support ticket failed:", err);
    return Response.json({ error: "Could not submit your ticket right now." }, { status: 500 });
  }
}
