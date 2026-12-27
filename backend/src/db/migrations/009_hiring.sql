-- Migration: 009_hiring
-- Powers the Hire page: agencies/creators post paid gigs ("hiring") or
-- unpaid/rev-share collaboration calls ("collaboration"); other users apply.

ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'new_application';
ALTER TYPE notification_type ADD VALUE IF NOT EXISTS 'application_status';

CREATE TYPE listing_type   AS ENUM ('hiring', 'collaboration');
CREATE TYPE budget_type    AS ENUM ('fixed', 'hourly', 'unpaid', 'revshare');
CREATE TYPE listing_status AS ENUM ('open', 'closed', 'filled');
CREATE TYPE application_status AS ENUM ('pending', 'accepted', 'rejected');

CREATE TABLE IF NOT EXISTS job_listings (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  posted_by        UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  listing_type     listing_type NOT NULL DEFAULT 'hiring',
  title            VARCHAR(150) NOT NULL,
  role_needed      VARCHAR(80)  NOT NULL,   -- e.g. "Video Editor", "Motion Designer"
  description      TEXT NOT NULL,
  skills           TEXT[] NOT NULL DEFAULT '{}',
  budget_type      budget_type NOT NULL DEFAULT 'fixed',
  budget_min       NUMERIC(10,2),
  budget_max       NUMERIC(10,2),
  timeline         VARCHAR(80),             -- free text, e.g. "2 weeks", "Ongoing"
  status           listing_status NOT NULL DEFAULT 'open',
  applicant_count  INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_listings_type   ON job_listings (listing_type, status);
CREATE INDEX IF NOT EXISTS idx_job_listings_poster  ON job_listings (posted_by);
CREATE INDEX IF NOT EXISTS idx_job_listings_created ON job_listings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_job_listings_skills  ON job_listings USING GIN (skills);

DROP TRIGGER IF EXISTS trg_job_listings_updated_at ON job_listings;
CREATE TRIGGER trg_job_listings_updated_at
  BEFORE UPDATE ON job_listings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS job_applications (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id         UUID NOT NULL REFERENCES job_listings (id) ON DELETE CASCADE,
  applicant_id   UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  cover_letter   TEXT NOT NULL,
  portfolio_link TEXT,
  status         application_status NOT NULL DEFAULT 'pending',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (job_id, applicant_id)
);

CREATE INDEX IF NOT EXISTS idx_job_applications_job       ON job_applications (job_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_applicant ON job_applications (applicant_id);

-- Keep job_listings.applicant_count in sync without an extra query on every read.
CREATE OR REPLACE FUNCTION bump_applicant_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE job_listings SET applicant_count = applicant_count + 1 WHERE id = NEW.job_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE job_listings SET applicant_count = GREATEST(0, applicant_count - 1) WHERE id = OLD.job_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_job_applications_count ON job_applications;
CREATE TRIGGER trg_job_applications_count
  AFTER INSERT OR DELETE ON job_applications
  FOR EACH ROW EXECUTE FUNCTION bump_applicant_count();
