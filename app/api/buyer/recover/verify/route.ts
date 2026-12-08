import { buildBuyerCookieHeader, signBuyerSession } from "@/lib/commerce";
import { getDb } from "@/lib/db";
import { sha256Hex } from "@/lib/security";

interface RecoveryJoinRow {
  token_id: string;
  buyer_id: string;
  email: string;
  expires_at: string;
  used_at: string | null;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawToken = url.searchParams.get("token")?.trim() || "";
    if (rawToken.length < 16) {
      return Response.redirect(`${url.origin}/recover-purchase?error=invalid`, 302);
    }

    const db = await getDb();
    const tokenHash = await sha256Hex(rawToken);
    const row = await db
      .prepare(
        `SELECT r.id as token_id, r.buyer_id, b.email, r.expires_at, r.used_at
         FROM purchase_recovery_tokens r
         JOIN buyers b ON b.id = r.buyer_id
         WHERE r.token_hash = ?`
      )
      .bind(tokenHash)
      .first<RecoveryJoinRow>();

    if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
      return Response.redirect(`${url.origin}/recover-purchase?error=expired`, 302);
    }

    // One-time use enforcement (PRD 9.7)
    await db
      .prepare(`UPDATE purchase_recovery_tokens SET used_at = datetime('now') WHERE id = ?`)
      .bind(row.token_id)
      .run();

    const sessionToken = await signBuyerSession(row.buyer_id, row.email);
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${url.origin}/account/purchases`,
        "Set-Cookie": buildBuyerCookieHeader(sessionToken),
      },
    });
  } catch (err) {
    console.error("Verify recovery token failed:", err);
    const origin = new URL(request.url).origin;
    return Response.redirect(`${origin}/recover-purchase?error=failed`, 302);
  }
}
