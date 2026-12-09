import { checkRateLimit, getDb } from "@/lib/db";
import { getClientIp, randomSecretToken, sanitizePlainText, sha256Hex } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      code?: string;
      passcode?: string;
    };

    const code = sanitizePlainText(body.code || "", 16).replace(/\s+/g, "").toLowerCase();
    const passcode = sanitizePlainText(body.passcode || "", 32).trim();

    if (!code || !passcode) {
      return Response.json(
        { error: "Please enter both your calendar code and owner password." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const ipHash = await sha256Hex(`recover-owner:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "recover_owner", 12, 15);
    if (!allowed) {
      return Response.json(
        { error: "Too many attempts. Please wait 15 minutes and try again." },
        { status: 429 }
      );
    }

    const row = await db
      .prepare(
        `SELECT e.id, e.code, e.owner_name, e.deleted_at, c.owner_passcode
         FROM events e
         JOIN event_credentials c ON c.event_id = e.id
         WHERE LOWER(e.code) = ?`
      )
      .bind(code)
      .first<{
        id: string;
        code: string;
        owner_name: string;
        deleted_at: string | null;
        owner_passcode: string | null;
      }>();

    if (!row || row.deleted_at || !row.owner_passcode) {
      return Response.json(
        { error: "Calendar code or owner password did not match." },
        { status: 401 }
      );
    }

    if (row.owner_passcode.trim().toLowerCase() !== passcode.toLowerCase()) {
      return Response.json(
        { error: "Calendar code or owner password did not match." },
        { status: 401 }
      );
    }

    // Mint a fresh device token so existing bookmarks on other browsers stay valid
    const newToken = randomSecretToken(24);
    const newTokenHash = await sha256Hex(newToken);
    await db
      .prepare(`INSERT INTO event_recovery_tokens (token_hash, event_id) VALUES (?, ?)`)
      .bind(newTokenHash, row.id)
      .run();

    return Response.json({
      code: row.code,
      ownerName: row.owner_name,
      managePath: `/manage/${newToken}`,
      sharePath: `/s/${row.code}`,
    });
  } catch (err) {
    console.error("Recover owner calendar failed:", err);
    return Response.json({ error: "Could not unlock calendar right now." }, { status: 500 });
  }
}
