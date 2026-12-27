CREATE TYPE product_type AS ENUM (
  'preset','lut','template','transition','sfx','vfx',
  'motion_graphic','font','overlay','project_file',
  'thumbnail_pack','plugin','stock_video','bundle','course','other'
);
CREATE TYPE product_software AS ENUM (
  'premiere_pro','after_effects','davinci_resolve',
  'capcut','final_cut_pro','vegas_pro','any','other'
);
CREATE TYPE license_type  AS ENUM ('personal','commercial','enterprise');
CREATE TYPE product_status AS ENUM ('draft','published','archived');

CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE,
  slug        VARCHAR(80) NOT NULL UNIQUE,
  description TEXT,
  icon        VARCHAR(50),
  parent_id   INTEGER REFERENCES categories (id),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO categories (name, slug, icon, sort_order) VALUES
  ('Courses',            'courses',             'GraduationCap',     1),
  ('Transition Packs',   'transition-packs',    'Layers',            2),
  ('Sound Effects',      'sound-effects',       'Music',             3),
  ('LUTs',               'luts',                'Palette',           4),
  ('Color Presets',      'color-presets',       'Droplets',          5),
  ('CapCut Templates',   'capcut-templates',    'Smartphone',        6),
  ('Premiere Templates', 'premiere-templates',  'Film',              7),
  ('After Effects',      'after-effects',       'Sparkles',          8),
  ('DaVinci Resolve',    'davinci-resolve',     'SlidersHorizontal', 9),
  ('Motion Graphics',    'motion-graphics',     'Zap',              10),
  ('Project Files',      'project-files',       'FolderOpen',       11),
  ('Thumbnail Packs',    'thumbnail-packs',     'Image',            12),
  ('Plugins',            'plugins',             'Puzzle',           13),
  ('Fonts',              'fonts',               'Type',             14),
  ('Overlays',           'overlays',            'Layers2',          15),
  ('Stock Videos',       'stock-videos',        'Video',            16),
  ('Assets',             'assets',              'Package',          17),
  ('Bundles',            'bundles',             'Gift',             18)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS products (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id       UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  category_id     INTEGER REFERENCES categories (id),
  title           VARCHAR(200) NOT NULL,
  slug            VARCHAR(220) NOT NULL UNIQUE,
  description     TEXT,
  product_type    product_type NOT NULL DEFAULT 'other',
  software        product_software NOT NULL DEFAULT 'any',
  license         license_type NOT NULL DEFAULT 'personal',
  price           NUMERIC(10,2) NOT NULL DEFAULT 0,
  compare_price   NUMERIC(10,2),
  status          product_status NOT NULL DEFAULT 'draft',
  thumbnail_url   TEXT,
  preview_url     TEXT,
  file_url        TEXT,
  file_size_bytes BIGINT,
  version         VARCHAR(20) DEFAULT '1.0',
  tags            TEXT[] DEFAULT '{}',
  download_count  INTEGER NOT NULL DEFAULT 0,
  view_count      INTEGER NOT NULL DEFAULT 0,
  average_rating  NUMERIC(3,2) NOT NULL DEFAULT 0,
  review_count    INTEGER NOT NULL DEFAULT 0,
  is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_seller   ON products (seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_status   ON products (status);
CREATE INDEX IF NOT EXISTS idx_products_created  ON products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_fts ON products
  USING GIN (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'')));

CREATE TABLE IF NOT EXISTS product_images (
  id          SERIAL PRIMARY KEY,
  product_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt         VARCHAR(200),
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images (product_id);

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();
