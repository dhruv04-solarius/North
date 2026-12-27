-- Migration: 007_courses
-- Extends the products table with course-specific structure.
-- A "course" product has sections, each section has lessons.

CREATE TYPE lesson_type AS ENUM (
  'video',      -- YouTube/Cloudinary video
  'text',       -- Rich text content
  'quiz',       -- Future: quiz questions
  'assignment'  -- Future: file submission
);

-- Course sections — ordered groups of lessons
CREATE TABLE IF NOT EXISTS course_sections (
  id          SERIAL PRIMARY KEY,
  product_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  title       VARCHAR(200) NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_sections_product ON course_sections (product_id, sort_order);

-- Course lessons — individual content units inside sections
CREATE TABLE IF NOT EXISTS course_lessons (
  id           SERIAL PRIMARY KEY,
  section_id   INTEGER NOT NULL REFERENCES course_sections (id) ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  title        VARCHAR(200) NOT NULL,
  type         lesson_type NOT NULL DEFAULT 'video',
  content      TEXT,              -- video URL or rich text body
  duration_sec INTEGER,           -- video duration in seconds (for progress display)
  is_preview   BOOLEAN NOT NULL DEFAULT FALSE,  -- free preview lesson
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lessons_section ON course_lessons (section_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_lessons_product ON course_lessons (product_id);

-- Enrollments — one row per user per course (backed by an order_item)
CREATE TABLE IF NOT EXISTS enrollments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_enrollments_user    ON enrollments (user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_product ON enrollments (product_id);

-- Lesson progress — tracks which lessons each enrolled user has completed
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id   INTEGER NOT NULL REFERENCES course_lessons (id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  completed   BOOLEAN NOT NULL DEFAULT FALSE,
  watched_sec INTEGER NOT NULL DEFAULT 0,   -- how many seconds watched (for video resume)
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_user    ON lesson_progress (user_id, product_id);
CREATE INDEX IF NOT EXISTS idx_progress_lesson  ON lesson_progress (lesson_id);
