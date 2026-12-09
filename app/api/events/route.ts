import { ALL_THEMES, type EventScene, type ThemeId } from "@/lib/constants";
import { checkRateLimit, getDb } from "@/lib/db";
import {
  addDaysToIsoDate,
  generateFriendlyPasscode,
  getClientIp,
  randomCode,
  randomSecretToken,
  sanitizePlainText,
  sha256Hex,
} from "@/lib/security";

const VALID_THEMES = new Set<string>(ALL_THEMES.map((t) => t.id));
const VALID_SCENES = new Set<EventScene>(["christmas", "birthday_wall", "birthday_countdown"]);

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      scene?: EventScene;
      ownerName?: string;
      theme?: string;
      mode?: number;
      startDate?: string;
      timezone?: string;
      pin?: string;
      ownerPasscode?: string;
      honeypot?: string;
    };

    if (body.honeypot && body.honeypot.trim().length > 0) {
      return Response.json({ error: "Invalid submission." }, { status: 400 });
    }

    const ownerName = sanitizePlainText(body.ownerName || "", 40);
    if (!ownerName) {
      return Response.json({ error: "Please enter a name." }, { status: 400 });
    }

    const scene: EventScene = VALID_SCENES.has(body.scene as EventScene)
      ? (body.scene as EventScene)
      : "christmas";

    let mode = 24;
    if (scene === "christmas") {
      mode = body.mode === 12 ? 12 : 24;
    } else if (scene === "birthday_wall") {
      mode = 1;
    } else if (scene === "birthday_countdown") {
      mode = body.mode === 3 || body.mode === 7 || body.mode === 12 ? body.mode : 7;
    }

    const defaultTheme: ThemeId = scene === "christmas" ? "snowy" : "birthday_dream";
    const theme: ThemeId = VALID_THEMES.has(body.theme || "")
      ? (body.theme as ThemeId)
      : defaultTheme;

    const currentYear = new Date().getUTCFullYear();
    const todayIso = new Date().toISOString().slice(0, 10);
    let startDate = scene === "christmas" ? `${currentYear}-12-01` : todayIso;
    if (body.startDate && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate)) {
      if (scene !== "christmas" || mode === 12) {
        startDate = body.startDate;
      }
    }

    const timezone = sanitizePlainText(body.timezone || "America/New_York", 64) || "America/New_York";

    const rawPin = (body.pin || "").trim();
    if (rawPin && !/^\d{4,6}$/.test(rawPin)) {
      return Response.json({ error: "PIN must be 4–6 digits." }, { status: 400 });
    }

    const db = await getDb();

    const ipHash = await sha256Hex(`create:${getClientIp(request)}`);
    const allowed = await checkRateLimit(db, ipHash, "create_event", 15, 60);
    if (!allowed) {
      return Response.json(
        { error: "Too many surprises created recently. Please try again later." },
        { status: 429 }
      );
    }

    const eventId = `evt_${crypto.randomUUID()}`;
    const code = randomCode(8);
    const managerToken = randomSecretToken(24);
    const managerTokenHash = await sha256Hex(managerToken);
    const pinHash = rawPin ? await sha256Hex(`pin:${eventId}:${rawPin}`) : null;
    const customPass = sanitizePlainText(body.ownerPasscode || "", 32);
    const ownerPasscode = customPass.length >= 4 ? customPass : generateFriendlyPasscode();

    await db
      .prepare(
        `INSERT INTO events (id, code, scene, owner_name, theme, mode, start_date, timezone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(eventId, code, scene, ownerName, theme, mode, startDate, timezone)
      .run();

    await db
      .prepare(
        `INSERT INTO event_credentials (event_id, manager_token_hash, pin_hash, owner_passcode)
         VALUES (?, ?, ?, ?)`
      )
      .bind(eventId, managerTokenHash, pinHash, ownerPasscode)
      .run();

    const doorStatements = [];
    for (let day = 1; day <= mode; day++) {
      // For birthday_countdown, startDate is the birthday (final day), so countdown leads up to it
      const offset = scene === "birthday_countdown" ? day - mode : day - 1;
      const unlockDate = addDaysToIsoDate(startDate, offset);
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
        scene,
        ownerName,
        theme,
        mode,
        startDate,
        timezone,
        hasPin: Boolean(pinHash),
        managerToken,
        sharePath: `/s/${code}`,
        managePath: `/manage/${managerToken}`,
        ownerPasscode,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create event failed:", err);
    return Response.json(
      { error: "Could not create your surprise right now. Please try again." },
      { status: 500 }
    );
  }
}
