import { FREE_THEMES, type ThemeId } from "@/lib/constants";
import { checkRateLimit, getDb } from "@/lib/db";
import {
  addDaysToIsoDate,
  getClientIp,
  randomCode,
  randomSecretToken,
  sanitizePlainText,
  sha256Hex,
} from "@/lib/security";

const VALID_THEMES = new Set<string>(FREE_THEMES.map((t) => t.id));

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      ownerName?: string;
      theme?: string;
      mode?: number;
      startDate?: string;
      timezone?: string;
      pin?: string;
      honeypot?: string;
    };

    // Bot honeypot silently rejected
    if (body.honeypot && body.honeypot.trim().length > 0) {
      return Response.json({ error: "Invalid submission." }, { status: 400 });
    }

    const ownerName = sanitizePlainText(body.ownerName || "", 40);
    if (!ownerName) {
      return Response.json({ error: "Please enter your name." }, { status: 400 });
    }

    const mode = body.mode === 12 ? 12 : 24;
    const theme: ThemeId = VALID_THEMES.has(body.theme || "")
      ? (body.theme as ThemeId)
      : "snowy";

    const currentYear = new Date().getUTCFullYear();
    let startDate = `${currentYear}-12-01`;
    if (mode === 12 && body.startDate && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate)) {
      startDate = body.startDate;
    }

    const timezone = sanitizePlainText(body.timezone || "America/New_York", 64) || "America/New_York";

    const rawPin = (body.pin || "").trim();
    if (rawPin && !/^\d{4,6}$/.test(rawPin)) {
      return Response.json({ error: "PIN must be 4–6 digits." }, { status: 400 });
    }

    const db = await getDb();

    // Rate limit: max 10 calendars per hour per IP hash
    const ipHash = await sha256Hex(`create:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "create_event", 10, 60);
    if (!allowed) {
      return Response.json(
        { error: "Too many calendars created recently. Please try again later." },
        { status: 429 }
      );
    }

    const eventId = `evt_${crypto.randomUUID()}`;
    const code = randomCode(8);
    const managerToken = randomSecretToken(24);
    const managerTokenHash = await sha256Hex(managerToken);
    const pinHash = rawPin ? await sha256Hex(`pin:${eventId}:${rawPin}`) : null;

    await db
      .prepare(
        `INSERT INTO events (id, code, scene, owner_name, theme, mode, start_date, timezone)
         VALUES (?, ?, 'christmas', ?, ?, ?, ?, ?)`
      )
      .bind(eventId, code, ownerName, theme, mode, startDate, timezone)
      .run();

    await db
      .prepare(
        `INSERT INTO event_credentials (event_id, manager_token_hash, pin_hash)
         VALUES (?, ?, ?)`
      )
      .bind(eventId, managerTokenHash, pinHash)
      .run();

    const doorStatements = [];
    for (let day = 1; day <= mode; day++) {
      const unlockDate = addDaysToIsoDate(startDate, day - 1);
      doorStatements.push(
        db
          .prepare(
            `INSERT INTO doors (id, event_id, day_number, unlock_date) VALUES (?, ?, ?, ?)`
          )
          .bind(`dr_${crypto.randomUUID()}`, eventId, day, unlockDate)
      );
    }
    await db.batch(doorStatements);

    return Response.json(
      {
        eventId,
        code,
        ownerName,
        theme,
        mode,
        startDate,
        timezone,
        hasPin: Boolean(pinHash),
        managerToken,
        sharePath: `/s/${code}`,
        managePath: `/manage/${managerToken}`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create event failed:", err);
    return Response.json(
      { error: "Could not create your calendar right now. Please try again." },
      { status: 500 }
    );
  }
}
