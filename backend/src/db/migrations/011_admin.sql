-- Migration: 011_admin
-- Backs the admin panel: account suspension for moderation, and an index to
-- keep role-filtered admin queries fast now that the users table will be
-- browsed and filtered directly.

ALTER TABLE users ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
