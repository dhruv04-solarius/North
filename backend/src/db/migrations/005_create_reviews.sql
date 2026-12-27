-- Migration: 005_create_reviews
-- Product reviews — one per buyer per product (enforced by unique constraint).

CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  buyer_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       VARCHAR(120),
  body        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, buyer_id)   -- one review per buyer per product
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews (product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_buyer   ON reviews (buyer_id);

-- Keep updated_at fresh
DROP TRIGGER IF EXISTS trg_reviews_updated_at ON reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Automatically recalculate average_rating + review_count on the product
-- whenever a review is inserted, updated, or deleted.
CREATE OR REPLACE FUNCTION sync_product_rating()
RETURNS TRIGGER AS $$
DECLARE
  pid UUID;
BEGIN
  pid := COALESCE(NEW.product_id, OLD.product_id);
  UPDATE products
  SET
    average_rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = pid),
    review_count   = (SELECT COUNT(*)                  FROM reviews WHERE product_id = pid)
  WHERE id = pid;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_rating_insert ON reviews;
DROP TRIGGER IF EXISTS trg_sync_rating_update ON reviews;
DROP TRIGGER IF EXISTS trg_sync_rating_delete ON reviews;

CREATE TRIGGER trg_sync_rating_insert
  AFTER INSERT ON reviews FOR EACH ROW EXECUTE FUNCTION sync_product_rating();
CREATE TRIGGER trg_sync_rating_update
  AFTER UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION sync_product_rating();
CREATE TRIGGER trg_sync_rating_delete
  AFTER DELETE ON reviews FOR EACH ROW EXECUTE FUNCTION sync_product_rating();
