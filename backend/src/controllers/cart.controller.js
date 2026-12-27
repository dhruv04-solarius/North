import { query } from "../config/db.js";

/** GET /api/cart */
export async function getCart(req, res, next) {
  try {
    const result = await query(
      `SELECT p.id, p.title, p.slug, p.thumbnail_url, p.price, p.compare_price,
              p.product_type, p.seller_id, u.name AS seller_name, u.username AS seller_username,
              ci.added_at
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN users u ON u.id = p.seller_id
       WHERE ci.user_id = $1
       ORDER BY ci.added_at DESC`,
      [req.user.id]
    );
    res.json({ items: result.rows });
  } catch (err) { next(err); }
}

/** GET /api/cart/count — lightweight badge count */
export async function getCartCount(req, res, next) {
  try {
    const result = await query("SELECT COUNT(*) AS count FROM cart_items WHERE user_id = $1", [req.user.id]);
    res.json({ count: parseInt(result.rows[0].count, 10) });
  } catch (err) { next(err); }
}

/** GET /api/cart/:productId/check */
export async function checkCart(req, res, next) {
  try {
    const result = await query(
      "SELECT 1 FROM cart_items WHERE user_id = $1 AND product_id = $2",
      [req.user.id, req.params.productId]
    );
    res.json({ inCart: result.rows.length > 0 });
  } catch (err) { next(err); }
}

/** POST /api/cart/:productId */
export async function addToCart(req, res, next) {
  try {
    const { productId } = req.params;
    const productResult = await query("SELECT id, seller_id, status FROM products WHERE id = $1", [productId]);
    if (!productResult.rows.length) return res.status(404).json({ error: "Product not found." });
    const product = productResult.rows[0];

    if (product.status !== "published") return res.status(400).json({ error: "This product isn't available." });
    if (product.seller_id === req.user.id) return res.status(400).json({ error: "You can't add your own product to the cart." });

    const owned = await query(
      `SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.order_id
       WHERE o.buyer_id = $1 AND o.status = 'completed' AND oi.product_id = $2`,
      [req.user.id, productId]
    );
    if (owned.rows.length) return res.status(400).json({ error: "You already own this product." });

    await query(
      "INSERT INTO cart_items (user_id, product_id) VALUES ($1,$2) ON CONFLICT (user_id, product_id) DO NOTHING",
      [req.user.id, productId]
    );
    res.status(201).json({ inCart: true });
  } catch (err) { next(err); }
}

/** DELETE /api/cart/:productId */
export async function removeFromCart(req, res, next) {
  try {
    await query("DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2", [req.user.id, req.params.productId]);
    res.json({ inCart: false });
  } catch (err) { next(err); }
}

/** DELETE /api/cart */
export async function clearCart(req, res, next) {
  try {
    await query("DELETE FROM cart_items WHERE user_id = $1", [req.user.id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}
