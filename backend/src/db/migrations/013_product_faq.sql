-- Migration: 013_product_faq
-- Seller-authored FAQ per product, shown on the product detail page.
-- Named in the original spec's Product Page section but never built.

ALTER TABLE products ADD COLUMN IF NOT EXISTS faq JSONB NOT NULL DEFAULT '[]';
