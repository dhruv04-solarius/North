-- Migration: 008_messaging
-- Direct messaging between two users (typically buyer <-> seller), optionally
-- scoped to a product for context ("Re: Cinematic LUT Pack").

-- New notification type for incoming messages. Must be committed before any
-- statement in the same session uses it, so it lives in its own migration
-- (each migration file already runs in its own transaction).
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'new_message';

CREATE TABLE IF NOT EXISTS conversations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Canonical pair ordering (user_one_id < user_two_id) guarantees exactly
  -- one thread per pair of users regardless of who started it.
  user_one_id            UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  user_two_id            UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id             UUID REFERENCES products (id) ON DELETE SET NULL,
  last_message           TEXT,
  last_message_sender_id UUID REFERENCES users (id) ON DELETE SET NULL,
  last_message_at        TIMESTAMPTZ,
  user_one_last_read_at  TIMESTAMPTZ,
  user_two_last_read_at  TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_one_id < user_two_id),
  UNIQUE (user_one_id, user_two_id)
);

CREATE INDEX IF NOT EXISTS idx_conversations_user_one   ON conversations (user_one_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_two   ON conversations (user_two_id);
CREATE INDEX IF NOT EXISTS idx_conversations_last_msg   ON conversations (last_message_at DESC NULLS LAST);

CREATE TABLE IF NOT EXISTS messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body            TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages (conversation_id, created_at);
