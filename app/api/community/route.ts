import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, sanitizePlainText, sha256Hex } from "@/lib/security";

const VALID_CATEGORIES = new Set(["Questions", "Ideas", "Bugs", "General Feedback"]);
const EXTERNAL_URL_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|xyz|ru|cn|top)\b)/i;

interface CommentRow {
  id: string;
  author_name: string;
  category: string;
  body: string;
  status: string;
  is_official: number;
  created_at: string;
}

interface ReplyRow {
  id: string;
  comment_id: string;
  author_name: string;
  body: string;
  is_official: number;
  created_at: string;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get("category") || "";
    const sort = url.searchParams.get("sort") === "unanswered" ? "unanswered" : "latest";
    const limit = Math.min(20, Math.max(1, Number(url.searchParams.get("limit")) || 20));
    const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);

    const db = await getDb();

    const params: unknown[] = [];
    let where = `moderation_status = 'Approved' AND status NOT IN ('Hidden', 'Removed')`;
    if (category && VALID_CATEGORIES.has(category)) {
      where += ` AND category = ?`;
      params.push(category);
    }
    if (sort === "unanswered") {
      where += ` AND status = 'Open'`;
    }

    const commentsRes = await db
      .prepare(
        `SELECT id, author_name, category, body, status, is_official, created_at
         FROM community_comments
         WHERE ${where}
         ORDER BY CASE WHEN status = 'Pinned' THEN 0 ELSE 1 END, created_at DESC
         LIMIT ? OFFSET ?`
      )
      .bind(...params, limit + 1, offset)
      .all<CommentRow>();

    const hasMore = commentsRes.results.length > limit;
    const pageComments = commentsRes.results.slice(0, limit);

    const repliesByComment = new Map<string, ReplyRow[]>();
    if (pageComments.length > 0) {
      const placeholders = pageComments.map(() => "?").join(",");
      const repliesRes = await db
        .prepare(
          `SELECT id, comment_id, author_name, body, is_official, created_at
           FROM community_replies
           WHERE comment_id IN (${placeholders}) AND deleted_at IS NULL
           ORDER BY created_at ASC`
        )
        .bind(...pageComments.map((c) => c.id))
        .all<ReplyRow>();

      for (const r of repliesRes.results) {
        const list = repliesByComment.get(r.comment_id) || [];
        list.push(r);
        repliesByComment.set(r.comment_id, list);
      }
    }

    const items = pageComments.map((c) => {
      const replies = repliesByComment.get(c.id) || [];
      return {
        id: c.id,
        authorName: c.author_name,
        category: c.category,
        body: c.body,
        status: c.status,
        isOfficial: Boolean(c.is_official),
        createdAt: c.created_at,
        replyCount: replies.length,
        replies: replies.map((r) => ({
          id: r.id,
          authorName: r.author_name,
          body: r.body,
          isOfficial: Boolean(r.is_official),
          createdAt: r.created_at,
        })),
      };
    });

    return Response.json({ items, hasMore });
  } catch (err) {
    console.error("List community comments failed:", err);
    return Response.json({ error: "Could not load community discussions." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      authorName?: string;
      category?: string;
      body?: string;
      visitorToken?: string;
      honeypot?: string;
    };

    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      return Response.json({ error: "Invalid submission." }, { status: 400 });
    }

    const body = sanitizePlainText(payload.body || "", 1000);
    if (body.length < 3) {
      return Response.json(
        { error: "Please write at least 3 characters for your post." },
        { status: 400 }
      );
    }

    // PRD 12.4 & 14.2: Disallow external links in regular community posts
    if (EXTERNAL_URL_RE.test(body)) {
      return Response.json(
        { error: "External links are not allowed in public community posts." },
        { status: 400 }
      );
    }

    const authorName = sanitizePlainText(payload.authorName || "", 32) || "Anonymous";
    const category = VALID_CATEGORIES.has(payload.category || "")
      ? payload.category!
      : "General Feedback";

    const db = await getDb();
    const visitorKey = await sha256Hex(
      `comm:${payload.visitorToken || getClientIp(request)}`
    );

    // PRD 14.1: max 2 posts/min, max 10 posts/day
    const okMin = await checkRateLimit(db, visitorKey, "comm_post_min", 2, 1);
    const okDay = await checkRateLimit(db, visitorKey, "comm_post_day", 10, 1440);
    if (!okMin || !okDay) {
      return Response.json(
        { error: "You're posting too fast. Please wait a moment before posting again." },
        { status: 429 }
      );
    }

    // Duplicate content check
    const bodyHash = await sha256Hex(body.toLowerCase());
    const dup = await db
      .prepare(`SELECT id FROM community_comments WHERE body_hash = ? LIMIT 1`)
      .bind(bodyHash)
      .first<{ id: string }>();

    if (dup) {
      return Response.json(
        { error: "This exact message has already been posted." },
        { status: 409 }
      );
    }

    const id = `cmt_${crypto.randomUUID()}`;
    await db
      .prepare(
        `INSERT INTO community_comments
          (id, author_name, category, body, body_hash, status, moderation_status, is_official, visitor_token_hash)
         VALUES (?, ?, ?, ?, ?, 'Open', 'Approved', 0, ?)`
      )
      .bind(id, authorName, category, body, bodyHash, visitorKey)
      .run();

    return Response.json(
      {
        id,
        authorName,
        category,
        body,
        status: "Open",
        isOfficial: false,
        createdAt: new Date().toISOString(),
        replyCount: 0,
        replies: [],
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create community post failed:", err);
    return Response.json({ error: "Could not publish post right now." }, { status: 500 });
  }
}
