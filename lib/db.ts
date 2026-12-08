import { env } from "cloudflare:workers";

export interface D1DatabaseLike {
  prepare(query: string): {
    bind(...values: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
      run(): Promise<{ success: boolean; meta: { changes?: number } }>;
    };
  };
  batch(statements: unknown[]): Promise<unknown[]>;
  exec(query: string): Promise<unknown>;
}

let schemaBootstrapped = false;

const INIT_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    scene TEXT NOT NULL DEFAULT 'christmas',
    owner_name TEXT NOT NULL,
    theme TEXT NOT NULL DEFAULT 'snowy',
    mode INTEGER NOT NULL DEFAULT 24,
    start_date TEXT NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'America/New_York',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    deleted_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_events_code ON events(code)`,
  `CREATE TABLE IF NOT EXISTS event_credentials (
    event_id TEXT PRIMARY KEY,
    manager_token_hash TEXT NOT NULL UNIQUE,
    pin_hash TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_event_credentials_token ON event_credentials(manager_token_hash)`,
  `CREATE TABLE IF NOT EXISTS doors (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    unlock_date TEXT NOT NULL,
    opened_at TEXT,
    UNIQUE(event_id, day_number)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_doors_event ON doors(event_id, day_number)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    door_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    sender_name TEXT NOT NULL,
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    body TEXT NOT NULL,
    sticker TEXT NOT NULL DEFAULT 'heart',
    wrap_type TEXT NOT NULL DEFAULT 'classic',
    visitor_token_hash TEXT NOT NULL,
    reply_event_code TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    deleted_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_messages_event ON messages(event_id, day_number)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_visitor ON messages(event_id, visitor_token_hash)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    id TEXT PRIMARY KEY,
    key_hash TEXT NOT NULL,
    action TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 1,
    window_start TEXT NOT NULL,
    UNIQUE(key_hash, action, window_start)
  )`,
];

export async function getDb(): Promise<D1DatabaseLike> {
  const db = (env as unknown as { DB?: D1DatabaseLike }).DB;
  if (!db) {
    throw new Error("Cloudflare D1 binding `DB` is not configured.");
  }
  if (!schemaBootstrapped) {
    for (const sql of INIT_STATEMENTS) {
      await db.prepare(sql).bind().run();
    }
    schemaBootstrapped = true;
  }
  return db;
}

export async function checkRateLimit(
  db: D1DatabaseLike,
  keyHash: string,
  action: string,
  limit: number,
  windowMinutes = 60
): Promise<boolean> {
  const now = new Date();
  const bucket = Math.floor(now.getTime() / (windowMinutes * 60 * 1000));
  const windowStart = String(bucket);

  const row = await db
    .prepare(
      `SELECT count FROM rate_limits WHERE key_hash = ? AND action = ? AND window_start = ?`
    )
    .bind(keyHash, action, windowStart)
    .first<{ count: number }>();

  if (row && row.count >= limit) {
    return false;
  }

  if (!row) {
    await db
      .prepare(
        `INSERT INTO rate_limits (id, key_hash, action, count, window_start) VALUES (?, ?, ?, 1, ?)`
      )
      .bind(`rl_${crypto.randomUUID()}`, keyHash, action, windowStart)
      .run();
  } else {
    await db
      .prepare(
        `UPDATE rate_limits SET count = count + 1 WHERE key_hash = ? AND action = ? AND window_start = ?`
      )
      .bind(keyHash, action, windowStart)
      .run();
  }
  return true;
}
