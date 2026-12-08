import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, sanitizePlainText, sha256Hex } from "@/lib/security";

const EXTERNAL_URL_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|xyz|ru|cn|top)\b)/i;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await context.params;
    const payload = (await request.json()) as {
      authorName?: string;
      body?: string;
      visitorToken?: string;
      honeypot?: string;
    };

    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      return Response.json({ error: "Invalid submission." }, { status: 400 });
    }

    const body = sanitizePlainText(payload.body || "", 500);
    if (body.length < 2) {
      return Response.json({ error: "Please write a reply first." }, { status: 400 });
    }
    if (EXTERNAL_URL_RE.test(body)) {
      return Response.json(
        { error: "External links are not allowed in community replies." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const parent = await db
      .prepare(
        `SELECT id FROM community_comments WHERE id = ? AND moderation_status = 'Approved' AND status NOT IN ('Hidden', 'Removed')`
      )
      .bind(commentId)
      .first<{ id: string }>();

    if (!parent) {
      return Response.json({ error: "Discussion not found." }, { status: 404 });
    }

    const visitorKey = await sha256Hex(`reply:${payload.visitorToken || getClientIp(request)}`);
    const allowed = await checkRateLimit(db, visitorKey, "comm_reply_min", 5, 1);
    if (!allowed) {
      return Response.json(
        { error: "Too many replies right now. Please wait a minute." },
        { status: 429 }
      );
    }

    const authorName = sanitizePlainText(payload.authorName || "", 32) || "Anonymous";
    const replyId = `rep_${crypto.randomUUID()}`;

    await db
      .prepare(
        `INSERT INTO community_replies (id, comment_id, author_name, body, is_official, visitor_token_hash)
         VALUES (?, ?, ?, ?, 0, ?)`
      )
      .bind(replyId, commentId, authorName, body, visitorKey)
      .run();

    return Response.json(
      {
        id: replyId,
        authorName,
        body,
        isOfficial: false,
        createdAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create community reply failed:", err);
    return Response.json({ error: "Could not post reply right now." }, { status: 500 });
  }
}
