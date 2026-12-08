import { getDb } from "@/lib/db";
import { getClientIp, sha256Hex } from "@/lib/security";

const VALID_REASONS = new Set([
  "Spam",
  "Harassment",
  "Inappropriate Content",
  "Misleading Information",
  "Other",
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await context.params;
    const payload = (await request.json()) as { reason?: string; visitorToken?: string };
    const reason = VALID_REASONS.has(payload.reason || "") ? payload.reason! : "Other";

    const db = await getDb();
    const visitorKey = await sha256Hex(`rep:${payload.visitorToken || getClientIp(request)}`);

    await db
      .prepare(
        `INSERT INTO community_reports (id, comment_id, reason, visitor_token_hash) VALUES (?, ?, ?, ?)`
      )
      .bind(`rpt_${crypto.randomUUID()}`, commentId, reason, visitorKey)
      .run();

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Report comment failed:", err);
    return Response.json({ error: "Could not submit report." }, { status: 500 });
  }
}
