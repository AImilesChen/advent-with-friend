import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, sha256Hex } from "@/lib/security";
import { claimWelcomeStars } from "@/lib/stars";

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => ({}))) as { visitorToken?: string };
    const visitorToken = (payload.visitorToken || request.headers.get("x-visitor-token") || "").trim();
    if (visitorToken.length < 8) {
      return Response.json({ error: "Missing visitor session." }, { status: 400 });
    }

    const db = await getDb();
    const ipHash = await sha256Hex(`welcome-stars:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "welcome_stars", 10, 60);
    if (!allowed) {
      return Response.json({ error: "Too many requests. Please try later." }, { status: 429 });
    }

    const visitorHash = await sha256Hex(`visitor:${visitorToken}`);
    const result = await claimWelcomeStars(db, visitorHash);
    return Response.json(result);
  } catch (err) {
    console.error("Claim welcome stars failed:", err);
    return Response.json({ error: "Could not claim welcome Stars right now." }, { status: 500 });
  }
}
