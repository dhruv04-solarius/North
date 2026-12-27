-- Migration: 010_coupons_bundles
-- Coupons: sellers discount their own products at checkout (orders.coupon_code
-- and orders.discount have existed since 004_create_orders.sql but were never
-- wired to real logic until now).
-- Bundles: reuse the existing products.product_type = 'bundle' value (and the
-- already-seeded "Bundles" category) — a bundle IS a product row; this table
-- just records which real products it unlocks on purchase.

CREATE TYPE coupon_discount_type AS ENUM ('percentage', 'fixed');

CREATE TABLE IF NOT EXISTS coupons (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  code           VARCHAR(30) NOT NULL UNIQUE,
  discount_type  coupon_discount_type NOT NULL DEFAULT 'percentage',
  discount_value NUMERIC(10,2) NOT NULL,
  product_id     UUID REFERENCES products (id) ON DELETE CASCADE, -- NULL = applies to all of this seller's products
  min_purchase   NUMERIC(10,2),
  max_uses       INTEGER,                 -- NULL = unlimited
  used_count     INTEGER NOT NULL DEFAULT 0,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at     TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupons_seller ON coupons (seller_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code   ON coupons (code);

CREATE TABLE IF NOT EXISTS bundle_items (
  bundle_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bundle_id, product_id),
  CHECK (bundle_id <> product_id)
);

CREATE INDEX IF NOT EXISTS idx_bundle_items_bundle ON bundle_items (bundle_id);
