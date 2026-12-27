-- Migration: 006_notifications_community

-- ─── Notifications ────────────────────────────────────────────────────────────
CREATE TYPE notification_type AS ENUM (
  'new_sale',        -- seller gets this when someone buys their product
  'new_review',      -- seller gets this when someone reviews their product
  'new_follower',    -- user gets this when someone follows them
  'product_update',  -- buyer gets this when a purchased product is updated
  'system'           -- platform-wide announcements
);

CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       VARCHAR(200) NOT NULL,
  body        TEXT,
  link        TEXT,           -- optional deep link (e.g. /products/slug)
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user    ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread  ON notifications (user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications (created_at DESC);

-- ─── Community Posts ──────────────────────────────────────────────────────────
CREATE TYPE post_category AS ENUM (
  'question',
  'showcase',
  'feedback',
  'challenge',
  'tip',
  'announcement',
  'hiring',
  'collab'
);

CREATE TABLE IF NOT EXISTS community_posts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  category     post_category NOT NULL DEFAULT 'question',
  title        VARCHAR(200) NOT NULL,
  body         TEXT NOT NULL,
  tags         TEXT[] DEFAULT '{}',
  upvotes      INTEGER NOT NULL DEFAULT 0,
  view_count   INTEGER NOT NULL DEFAULT 0,
  reply_count  INTEGER NOT NULL DEFAULT 0,
  is_pinned    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_posts_author   ON community_posts (author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON community_posts (category);
CREATE INDEX IF NOT EXISTS idx_posts_created  ON community_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_fts ON community_posts
  USING GIN (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(body,'')));

-- Post replies
CREATE TABLE IF NOT EXISTS post_replies (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id    UUID NOT NULL REFERENCES community_posts (id) ON DELETE CASCADE,
  author_id  UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body       TEXT NOT NULL,
  upvotes    INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_replies_post ON post_replies (post_id);

-- Post upvotes (prevents double-voting)
CREATE TABLE IF NOT EXISTS post_votes (
  user_id  UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  post_id  UUID NOT NULL REFERENCES community_posts (id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, post_id)
);

-- Auto-sync reply_count
CREATE OR REPLACE FUNCTION sync_reply_count()
RETURNS TRIGGER AS $$
DECLARE pid UUID;
BEGIN
  pid := COALESCE(NEW.post_id, OLD.post_id);
  UPDATE community_posts SET reply_count = (SELECT COUNT(*) FROM post_replies WHERE post_id = pid) WHERE id = pid;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_reply_count_insert ON post_replies;
DROP TRIGGER IF EXISTS trg_reply_count_delete ON post_replies;
CREATE TRIGGER trg_reply_count_insert AFTER INSERT ON post_replies FOR EACH ROW EXECUTE FUNCTION sync_reply_count();
CREATE TRIGGER trg_reply_count_delete AFTER DELETE ON post_replies FOR EACH ROW EXECUTE FUNCTION sync_reply_count();

DROP TRIGGER IF EXISTS trg_posts_updated_at ON community_posts;
CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON community_posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── Followers ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS follows (
  follower_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower  ON follows (follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows (following_id);
