import { query } from "../config/db.js";
import slugify from "../utils/slugify.js";

/** POST /api/bundles — seller combines 2+ of their own products into one listing */
export async function createBundle(req, res, next) {
  try {
    const seller_id = req.user.id;
    const { title, description, productIds = [], price, thumbnailUrl } = req.body;

    if (!title?.trim()) return res.status(400).json({ error: "Title is required." });
    if (!Array.isArray(productIds) || productIds.length < 2)
      return res.status(400).json({ error: "A bundle needs at least 2 products." });
    if (!price || Number(price) <= 0) return res.status(400).json({ error: "Bundle price must be greater than 0." });

    const owned = await query(
      `SELECT id, price, thumbnail_url FROM products
       WHERE id = ANY($1::uuid[]) AND seller_id = $2 AND status = 'published' AND product_type <> 'bundle'`,
      [productIds, seller_id]
    );
    if (owned.rows.length !== productIds.length)
      return res.status(400).json({ error: "All bundle items must be your own published products." });

    const individualTotal = owned.rows.reduce((sum, p) => sum + Number(p.price), 0);
    if (Number(price) >= individualTotal)
      return res.status(400).json({ error: `Bundle price should be less than the combined price (₹${individualTotal.toLocaleString()}).` });

    const bundlesCategory = await query("SELECT id FROM categories WHERE slug = 'bundles'");
    const category_id = bundlesCategory.rows[0]?.id || null;

    let base = slugify(title), slug = base, attempt = 0;
    while (true) {
      const ex = await query("SELECT id FROM products WHERE slug = $1", [slug]);
      if (!ex.rows.length) break;
      slug = `${base}-${++attempt}`;
    }

    const bundleResult = await query(
      `INSERT INTO products (seller_id, category_id, title, slug, description, product_type,
         price, compare_price, thumbnail_url, status)
       VALUES ($1,$2,$3,$4,$5,'bundle',$6,$7,$8,'published') RETURNING *`,
      [
        seller_id, category_id, title.trim(), slug, description?.trim() || null,
        Number(price), individualTotal, thumbnailUrl || owned.rows[0]?.thumbnail_url || null,
      ]
    );
    const bundle = bundleResult.rows[0];

    const values = productIds.map((_, i) => `($1, $${i + 2}, ${i})`).join(",");
    await query(
      `INSERT INTO bundle_items (bundle_id, product_id, sort_order) VALUES ${values}`,
      [bundle.id, ...productIds]
    );

    res.status(201).json(bundle);
  } catch (err) { next(err); }
}

/** GET /api/bundles/:id/items — public, what's included in this bundle */
export async function getBundleItems(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT p.id, p.title, p.slug, p.thumbnail_url, p.price, p.product_type,
              p.average_rating, p.review_count
       FROM bundle_items bi
       JOIN products p ON p.id = bi.product_id
       WHERE bi.bundle_id = $1
       ORDER BY bi.sort_order`,
      [id]
    );
    res.json({ items: result.rows });
  } catch (err) { next(err); }
}

/** GET /api/bundles/mine — bundles the current user has created */
export async function listMyBundles(req, res, next) {
  try {
    const result = await query(
      `SELECT p.*, (SELECT COUNT(*) FROM bundle_items bi WHERE bi.bundle_id = p.id) AS item_count
       FROM products p
       WHERE p.seller_id = $1 AND p.product_type = 'bundle'
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );
    res.json({ bundles: result.rows });
  } catch (err) { next(err); }
}

/** DELETE /api/bundles/:id — owner only. Removes the bundle listing, not the underlying products. */
export async function deleteBundle(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT seller_id, product_type FROM products WHERE id = $1", [id]);
    if (!existing.rows.length || existing.rows[0].product_type !== "bundle")
      return res.status(404).json({ error: "Bundle not found." });
    if (existing.rows[0].seller_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });
    await query("DELETE FROM products WHERE id = $1", [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}
