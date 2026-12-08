-- Phase 2B: Free Visitor Stars (PRD 8.3) + Anti-abuse daily/lifetime caps

CREATE TABLE IF NOT EXISTS visitor_star_accounts (
  visitor_token_hash TEXT PRIMARY KEY,
  balance INTEGER NOT NULL DEFAULT 0,
  lifetime_earned INTEGER NOT NULL DEFAULT 0,
  daily_earned INTEGER NOT NULL DEFAULT 0,
  daily_date TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
