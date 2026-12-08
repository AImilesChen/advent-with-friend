import { getRuntimeSecret } from "@/lib/commerce";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, randomSecretToken, sanitizePlainText, sha256Hex } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { email?: string };
    const email = sanitizePlainText(payload.email || "", 120).toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Please enter a valid checkout email." }, { status: 400 });
    }

    const db = await getDb();
    const ipHash = await sha256Hex(`recover:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "buyer_recover", 5, 15);
    if (!allowed) {
      return Response.json(
        { error: "Too many recovery requests. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    // Always return the same privacy-safe message whether email exists or not (prevents email enumeration!)
    const buyer = await db
      .prepare(`SELECT id FROM buyers WHERE email = ?`)
      .bind(email)
      .first<{ id: string }>();

    if (buyer) {
      const rawToken = randomSecretToken(24);
      const tokenHash = await sha256Hex(rawToken);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      await db
        .prepare(
          `INSERT INTO purchase_recovery_tokens (id, buyer_id, token_hash, expires_at)
           VALUES (?, ?, ?, ?)`
        )
        .bind(`rec_${crypto.randomUUID()}`, buyer.id, tokenHash, expiresAt)
        .run();

      const origin = new URL(request.url).origin;
      const verifyUrl = `${origin}/api/buyer/recover/verify?token=${encodeURIComponent(rawToken)}`;

      const resendKey = getRuntimeSecret("RESEND_API_KEY");
      if (resendKey) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${SITE_NAME} <${SUPPORT_EMAIL}>`,
            to: [email],
            subject: "Restore your Advent With Friend Stars & purchases",
            text: `Click this one-time link within 15 minutes to restore your Stars and purchase history on this device:\n\n${verifyUrl}\n\nIf you did not request this, you can safely ignore this email.`,
          }),
        });
      }
    }

    return Response.json({
      ok: true,
      message:
        "If we found purchases for that email, we sent a 15-minute one-time recovery link to your inbox.",
    });
  } catch (err) {
    console.error("Recover purchase error:", err);
    return Response.json({ error: "Could not process recovery request." }, { status: 500 });
  }
}
