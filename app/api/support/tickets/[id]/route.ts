import { getDb } from "@/lib/db";
import { sanitizePlainText, sha256Hex } from "@/lib/security";

interface TicketRow {
  id: string;
  ticket_number: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  order_id: string | null;
  event_code: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface TicketMsgRow {
  id: string;
  sender_role: string;
  body: string;
  created_at: string;
}

async function resolvePrivateTicket(ticketNumber: string, tokenHeader: string | null) {
  if (!tokenHeader || tokenHeader.trim().length < 16) return null;
  const db = await getDb();
  const hash = await sha256Hex(tokenHeader.trim());
  const row = await db
    .prepare(
      `SELECT id, ticket_number, name, email, category, subject, order_id, event_code, status, created_at, updated_at
       FROM support_tickets
       WHERE ticket_number = ? AND access_token_hash = ?`
    )
    .bind(ticketNumber, hash)
    .first<TicketRow>();
  return row ? { db, row } : null;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketNumber } = await context.params;
    const found = await resolvePrivateTicket(ticketNumber, request.headers.get("x-ticket-token"));
    if (!found) {
      return Response.json({ error: "Ticket not found or access denied." }, { status: 403 });
    }

    const msgs = await found.db
      .prepare(
        `SELECT id, sender_role, body, created_at FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC`
      )
      .bind(found.row.id)
      .all<TicketMsgRow>();

    return Response.json({
      ticketNumber: found.row.ticket_number,
      name: found.row.name,
      category: found.row.category,
      subject: found.row.subject,
      orderId: found.row.order_id,
      eventCode: found.row.event_code,
      status: found.row.status,
      createdAt: found.row.created_at,
      messages: msgs.results.map((m) => ({
        id: m.id,
        senderRole: m.sender_role,
        body: m.body,
        createdAt: m.created_at,
      })),
    });
  } catch (err) {
    console.error("Get ticket detail failed:", err);
    return Response.json({ error: "Could not load ticket." }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketNumber } = await context.params;
    const found = await resolvePrivateTicket(ticketNumber, request.headers.get("x-ticket-token"));
    if (!found) {
      return Response.json({ error: "Ticket not found or access denied." }, { status: 403 });
    }

    const payload = (await request.json()) as { body?: string };
    const body = sanitizePlainText(payload.body || "", 2000);
    if (body.length < 2) {
      return Response.json({ error: "Please write a message." }, { status: 400 });
    }

    const msgId = `tmsg_${crypto.randomUUID()}`;
    await found.db
      .prepare(
        `INSERT INTO support_messages (id, ticket_id, sender_role, body) VALUES (?, ?, 'user', ?)`
      )
      .bind(msgId, found.row.id, body)
      .run();

    await found.db
      .prepare(
        `UPDATE support_tickets SET status = 'Waiting for Admin', updated_at = datetime('now') WHERE id = ?`
      )
      .bind(found.row.id)
      .run();

    return Response.json(
      { id: msgId, senderRole: "user", body, createdAt: new Date().toISOString() },
      { status: 201 }
    );
  } catch (err) {
    console.error("Reply to ticket failed:", err);
    return Response.json({ error: "Could not send message." }, { status: 500 });
  }
}
