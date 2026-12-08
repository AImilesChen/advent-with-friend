-- Advent With Friend — Cloudflare D1 Schema (Phase 1A MVP)
-- All primary keys are prefixed TEXT UUIDs; all timestamps UTC ISO-8601.

CREATE TABLE IF NOT EXISTS events (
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
);

CREATE INDEX IF NOT EXISTS idx_events_code ON events(code);

CREATE TABLE IF NOT EXISTS event_credentials (
  event_id TEXT PRIMARY KEY,
  manager_token_hash TEXT NOT NULL UNIQUE,
  pin_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_event_credentials_token ON event_credentials(manager_token_hash);

CREATE TABLE IF NOT EXISTS doors (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  unlock_date TEXT NOT NULL,
  opened_at TEXT,
  UNIQUE(event_id, day_number),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_doors_event ON doors(event_id, day_number);

CREATE TABLE IF NOT EXISTS messages (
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
  deleted_at TEXT,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (door_id) REFERENCES doors(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_event ON messages(event_id, day_number);
CREATE INDEX IF NOT EXISTS idx_messages_visitor ON messages(event_id, visitor_token_hash);

CREATE TABLE IF NOT EXISTS rate_limits (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL,
  action TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TEXT NOT NULL,
  UNIQUE(key_hash, action, window_start)
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_lookup ON rate_limits(key_hash, action, window_start);
