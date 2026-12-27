-- Migration: 015_blog
-- A minimal blog CMS — admin-authored posts, public list/detail pages.
-- Closes the last of the dead Footer links from Phase 15 (/blog).

CREATE TYPE blog_status AS ENUM ('draft', 'published');

CREATE TABLE IF NOT EXISTS blog_posts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title          VARCHAR(200) NOT NULL,
  slug           VARCHAR(220) NOT NULL UNIQUE,
  excerpt        VARCHAR(300),
  content        TEXT NOT NULL,
  cover_image_url TEXT,
  status         blog_status NOT NULL DEFAULT 'draft',
  published_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status_published ON blog_posts (status, published_at DESC);

DROP TRIGGER IF EXISTS trg_blog_posts_updated_at ON blog_posts;
CREATE TRIGGER trg_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
