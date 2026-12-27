import { query } from "../config/db.js";

function normalizeCode(code) {
  return (code || "").trim().toUpperCase();
}

/** POST /api/coupons — seller creates a coupon for their own product(s) */
export async function createCoupon(req, res, next) {
  try {
    const seller_id = req.user.id;
    const { code, discountType = "percentage", discountValue, productId, minPurchase, maxUses, expiresAt } = req.body;

    const normalized = normalizeCode(code);
    if (!normalized || normalized.length < 3) return res.status(400).json({ error: "Code must be at least 3 characters." });
    if (!/^[A-Z0-9_-]+$/.test(normalized)) return res.status(400).json({ error: "Code can only contain letters, numbers, - and _." });
    if (!discountValue || Number(discountValue) <= 0) return res.status(400).json({ error: "Discount value must be greater than 0." });
    if (discountType === "percentage" && Number(discountValue) > 100) return res.status(400).json({ error: "Percentage discount can't exceed 100." });

    if (productId) {
      const owned = await query("SELECT id FROM products WHERE id = $1 AND seller_id = $2", [productId, seller_id]);
      if (!owned.rows.length) return res.status(403).json({ error: "You can only scope a coupon to your own product." });
    }

    const existing = await query("SELECT id FROM coupons WHERE code = $1", [normalized]);
    if (existing.rows.length) return res.status(409).json({ error: "That code is already taken. Try another." });

    const result = await query(
      `INSERT INTO coupons (seller_id, code, discount_type, discount_value, product_id, min_purchase, max_uses, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        seller_id, normalized, discountType, Number(discountValue), productId || null,
        minPurchase ? Number(minPurchase) : null, maxUses ? parseInt(maxUses, 10) : null,
        expiresAt || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/** GET /api/coupons/mine */
export async function listMyCoupons(req, res, next) {
  try {
    const result = await query(
      `SELECT c.*, p.title AS product_title, p.slug AS product_slug
       FROM coupons c
       LEFT JOIN products p ON p.id = c.product_id
       WHERE c.seller_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json({ coupons: result.rows });
  } catch (err) { next(err); }
}

/** PATCH /api/coupons/:id — owner only. Toggle active, adjust caps. */
export async function updateCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT seller_id FROM coupons WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Coupon not found." });
    if (existing.rows[0].seller_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const fields = [];
    const params = [];
    const { isActive, maxUses, expiresAt } = req.body;

    if (isActive !== undefined) { params.push(isActive); fields.push(`is_active = $${params.length}`); }
    if (maxUses !== undefined)  { params.push(maxUses === null || maxUses === "" ? null : parseInt(maxUses, 10)); fields.push(`max_uses = $${params.length}`); }
    if (expiresAt !== undefined){ params.push(expiresAt || null); fields.push(`expires_at = $${params.length}`); }
    if (!fields.length) return res.status(400).json({ error: "Nothing to update." });

    params.push(id);
    const result = await query(
      `UPDATE coupons SET ${fields.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** DELETE /api/coupons/:id — owner only */
export async function deleteCoupon(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT seller_id FROM coupons WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Coupon not found." });
    if (existing.rows[0].seller_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });
    await query("DELETE FROM coupons WHERE id = $1", [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

/**
 * Shared validity + discount computation. Used by both the pre-checkout
 * /validate endpoint and the real redemption inside orders.controller.js —
 * the latter must never trust a discount amount computed client-side.
 */
export async function evaluateCoupon(code, productIds, dbClient) {
  const run = dbClient ? (text, params) => dbClient.query(text, params) : query;
  const normalized = normalizeCode(code);
  if (!normalized) return { valid: false, error: "Enter a coupon code." };

  const result = await run("SELECT * FROM coupons WHERE code = $1", [normalized]);
  if (!result.rows.length) return { valid: false, error: "Invalid coupon code." };
  const coupon = result.rows[0];

  if (!coupon.is_active) return { valid: false, error: "This coupon is no longer active." };
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return { valid: false, error: "This coupon has expired." };
  if (coupon.max_uses != null && coupon.used_count >= coupon.max_uses) return { valid: false, error: "This coupon has reached its usage limit." };

  const productsResult = await run(
    `SELECT id, seller_id, price FROM products WHERE id = ANY($1::uuid[])`,
    [productIds]
  );
  const products = productsResult.rows;
  if (!products.length) return { valid: false, error: "No valid products to apply this coupon to." };

  // A coupon only discounts its own seller's products.
  const foreignProduct = products.find(p => p.seller_id !== coupon.seller_id);
  if (foreignProduct) return { valid: false, error: "This coupon doesn't apply to one or more items in your cart." };

  // If scoped to a single product, every item must be that product.
  if (coupon.product_id) {
    const mismatch = products.find(p => p.id !== coupon.product_id);
    if (mismatch) return { valid: false, error: "This coupon only applies to a specific product." };
  }

  const subtotal = products.reduce((sum, p) => sum + Number(p.price), 0);
  if (coupon.min_purchase && subtotal < Number(coupon.min_purchase)) {
    return { valid: false, error: `Minimum purchase of ₹${Number(coupon.min_purchase).toLocaleString()} required.` };
  }

  const rawDiscount = coupon.discount_type === "percentage"
    ? subtotal * (Number(coupon.discount_value) / 100)
    : Number(coupon.discount_value);
  const discount = Math.min(subtotal, Math.round(rawDiscount * 100) / 100);

  return { valid: true, coupon, subtotal, discount };
}

/** POST /api/coupons/validate — pre-checkout preview, no side effects */
export async function validateCoupon(req, res, next) {
  try {
    const { code, productIds } = req.body;
    if (!Array.isArray(productIds) || !productIds.length) {
      return res.status(400).json({ error: "No products specified." });
    }
    const result = await evaluateCoupon(code, productIds);
    if (!result.valid) return res.status(400).json({ error: result.error });
    res.json({
      valid: true,
      code: result.coupon.code,
      discountType: result.coupon.discount_type,
      discountValue: Number(result.coupon.discount_value),
      discount: result.discount,
      subtotal: result.subtotal,
      total: Math.max(0, result.subtotal - result.discount),
    });
  } catch (err) { next(err); }
}
