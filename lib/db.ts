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
    owner_passcode TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_event_credentials_token ON event_credentials(manager_token_hash)`,
  `CREATE TABLE IF NOT EXISTS event_recovery_tokens (
    token_hash TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_event_recovery_event ON event_recovery_tokens(event_id)`,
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
  `CREATE TABLE IF NOT EXISTS community_comments (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL DEFAULT 'Anonymous',
    category TEXT NOT NULL DEFAULT 'General Feedback',
    body TEXT NOT NULL,
    body_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    moderation_status TEXT NOT NULL DEFAULT 'Approved',
    is_official INTEGER NOT NULL DEFAULT 0,
    visitor_token_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_comm_comments_list ON community_comments(moderation_status, status, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_comm_comments_hash ON community_comments(body_hash)`,
  `CREATE TABLE IF NOT EXISTS community_replies (
    id TEXT PRIMARY KEY,
    comment_id TEXT NOT NULL,
    author_name TEXT NOT NULL DEFAULT 'Anonymous',
    body TEXT NOT NULL,
    is_official INTEGER NOT NULL DEFAULT 0,
    visitor_token_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    deleted_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_comm_replies_comment ON community_replies(comment_id, created_at ASC)`,
  `CREATE TABLE IF NOT EXISTS community_reports (
    id TEXT PRIMARY KEY,
    comment_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    visitor_token_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    ticket_number TEXT NOT NULL UNIQUE,
    access_token_hash TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    order_id TEXT,
    event_code TEXT,
    status TEXT NOT NULL DEFAULT 'Open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_support_tickets_token ON support_tickets(access_token_hash)`,
  `CREATE TABLE IF NOT EXISTS support_messages (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    sender_role TEXT NOT NULL DEFAULT 'user',
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON support_messages(ticket_id, created_at ASC)`,
  `CREATE TABLE IF NOT EXISTS buyers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    stripe_customer_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_buyers_email ON buyers(email)`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    buyer_id TEXT,
    event_id TEXT,
    product_id TEXT NOT NULL,
    stripe_checkout_session_id TEXT UNIQUE,
    stripe_payment_intent_id TEXT,
    amount INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'usd',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    paid_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS payment_events (
    id TEXT PRIMARY KEY,
    stripe_event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    processing_status TEXT NOT NULL DEFAULT 'processed',
    processed_at TEXT NOT NULL DEFAULT (datetime('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS point_accounts (
    buyer_id TEXT PRIMARY KEY,
    balance INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS point_transactions (
    id TEXT PRIMARY KEY,
    buyer_id TEXT NOT NULL,
    type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    reason TEXT NOT NULL,
    reference_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_point_tx_buyer ON point_transactions(buyer_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS product_entitlements (
    id TEXT PRIMARY KEY,
    buyer_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    event_id TEXT,
    entitlement_status TEXT NOT NULL DEFAULT 'active',
    granted_at TEXT NOT NULL DEFAULT (datetime('now')),
    revoked_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS purchase_recovery_tokens (
    id TEXT PRIMARY KEY,
    buyer_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS refunds (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    stripe_refund_id TEXT,
    amount INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'usd',
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'requested',
    requested_at TEXT NOT NULL DEFAULT (datetime('now')),
    processed_at TEXT,
    processed_by TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS visitor_star_accounts (
    visitor_token_hash TEXT PRIMARY KEY,
    balance INTEGER NOT NULL DEFAULT 0,
    lifetime_earned INTEGER NOT NULL DEFAULT 0,
    daily_earned INTEGER NOT NULL DEFAULT 0,
    daily_date TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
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
    try {
      await db.prepare(`ALTER TABLE event_credentials ADD COLUMN owner_passcode TEXT`).bind().run();
    } catch {
      // Column already exists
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
