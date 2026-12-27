-- Migration: 014_support
-- Support Tickets — named in the original spec's Admin Panel section, never
-- built. Distinct from the buyer<->seller DMs in 008_messaging.sql: this is
-- a user<->platform channel with a status lifecycle admins manage.

ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'ticket_reply';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'ticket_status';

CREATE TYPE ticket_category AS ENUM ('billing', 'technical', 'account', 'product', 'other');
CREATE TYPE ticket_status   AS ENUM ('open', 'in_progress', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high');

CREATE TABLE IF NOT EXISTS support_tickets (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  subject    VARCHAR(150) NOT NULL,
  category   ticket_category NOT NULL DEFAULT 'other',
  status     ticket_status NOT NULL DEFAULT 'open',
  priority   ticket_priority NOT NULL DEFAULT 'medium',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user   ON support_tickets (user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status  ON support_tickets (status);

DROP TRIGGER IF EXISTS trg_support_tickets_updated_at ON support_tickets;
CREATE TRIGGER trg_support_tickets_updated_at
  BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS support_ticket_messages (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id     UUID NOT NULL REFERENCES support_tickets (id) ON DELETE CASCADE,
  sender_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body          TEXT NOT NULL,
  is_staff_reply BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON support_ticket_messages (ticket_id, created_at);
