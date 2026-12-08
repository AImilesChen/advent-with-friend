import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDb();
    await db.prepare("SELECT 1 as ok").bind().first();
    return Response.json({ ok: true, db: "connected", timestamp: new Date().toISOString() });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Database unavailable" },
      { status: 503 }
    );
  }
}
