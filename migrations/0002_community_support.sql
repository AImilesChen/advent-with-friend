-- Phase 1C: Help & Community + Help & Support D1 Schema (PRD Ch. 12, 13, 16)

CREATE TABLE IF NOT EXISTS community_comments (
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
);

CREATE INDEX IF NOT EXISTS idx_comm_comments_list ON community_comments(moderation_status, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comm_comments_hash ON community_comments(body_hash);

CREATE TABLE IF NOT EXISTS community_replies (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Anonymous',
  body TEXT NOT NULL,
  is_official INTEGER NOT NULL DEFAULT 0,
  visitor_token_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT,
  FOREIGN KEY (comment_id) REFERENCES community_comments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_comm_replies_comment ON community_replies(comment_id, created_at ASC);

CREATE TABLE IF NOT EXISTS community_reports (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  visitor_token_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (comment_id) REFERENCES community_comments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS support_tickets (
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
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_token ON support_tickets(access_token_hash);

CREATE TABLE IF NOT EXISTS support_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL,
  sender_role TEXT NOT NULL DEFAULT 'user',
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON support_messages(ticket_id, created_at ASC);
