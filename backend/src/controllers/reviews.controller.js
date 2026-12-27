import { query } from "../config/db.js";

/**
 * GET /api/reviews/:productId
 * Lists all reviews for a product, most recent first.
 */
export async function listReviews(req, res, next) {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);

    const result = await query(
      `SELECT
         r.id, r.rating, r.title, r.body, r.created_at,
         u.id AS buyer_id, u.name AS buyer_name,
         u.username AS buyer_username, u.avatar_url AS buyer_avatar
       FROM reviews r
       JOIN users u ON u.id = r.buyer_id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [productId, Number(limit), offset]
    );

    const countResult = await query(
      "SELECT COUNT(*) AS total FROM reviews WHERE product_id = $1",
      [productId]
    );

    res.json({
      reviews: result.rows,
      total: parseInt(countResult.rows[0].total),
    });
  } catch (err) { next(err); }
}

/**
 * POST /api/reviews/:productId
 * Create or update a review (upsert — one per buyer per product).
 * Buyer must have purchased the product.
 */
export async function createReview(req, res, next) {
  try {
    const { productId } = req.params;
    const buyer_id = req.user.id;
    const { rating, title, body } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5." });
    }

    // Verify buyer has purchased this product
    const purchased = await query(
      `SELECT 1 FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.product_id = $1 AND o.buyer_id = $2 AND o.status = 'completed'`,
      [productId, buyer_id]
    );

    // Free products can also be reviewed if downloaded
    const downloaded = await query(
      `SELECT 1 FROM downloads WHERE product_id = $1 AND user_id = $2`,
      [productId, buyer_id]
    );

    if (!purchased.rows.length && !downloaded.rows.length) {
      return res.status(403).json({
        error: "You must purchase or download this product before leaving a review.",
      });
    }

    // Upsert — update if they've already reviewed, insert otherwise
    const result = await query(
      `INSERT INTO reviews (product_id, buyer_id, rating, title, body)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (product_id, buyer_id)
       DO UPDATE SET rating = $3, title = $4, body = $5, updated_at = now()
       RETURNING *`,
      [productId, buyer_id, Number(rating), title?.trim() || null, body?.trim() || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/**
 * DELETE /api/reviews/:productId
 * Buyer deletes their own review.
 */
export async function deleteReview(req, res, next) {
  try {
    const { productId } = req.params;
    const buyer_id = req.user.id;

    const result = await query(
      "DELETE FROM reviews WHERE product_id = $1 AND buyer_id = $2 RETURNING id",
      [productId, buyer_id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Review not found." });
    }

    res.json({ success: true });
  } catch (err) { next(err); }
}
