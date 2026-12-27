import { query } from "../config/db.js";

// ─── SELLER STATS (for dashboard) ────────────────────────────────────────────

/**
 * GET /api/seller/stats
 * Returns revenue, sales, product counts, and top products for the logged-in seller.
 */
export async function getSellerStats(req, res, next) {
  try {
    const seller_id = req.user.id;

    const [revenue, products, topProducts, recentOrders] = await Promise.all([
      // Total revenue + sales count
      query(
        `SELECT
           COALESCE(SUM(oi.price_paid), 0) AS total_revenue,
           COUNT(oi.id)                     AS total_sales,
           COUNT(DISTINCT o.buyer_id)       AS unique_buyers
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE oi.seller_id = $1 AND o.status = 'completed'`,
        [seller_id]
      ),

      // Product counts by status
      query(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'published') AS published,
           COUNT(*) FILTER (WHERE status = 'draft')     AS drafts,
           COALESCE(SUM(download_count), 0)             AS total_downloads,
           COALESCE(SUM(view_count), 0)                 AS total_views
         FROM products WHERE seller_id = $1`,
        [seller_id]
      ),

      // Top 5 products by revenue
      query(
        `SELECT
           p.id, p.title, p.slug, p.thumbnail_url,
           p.price, p.download_count, p.average_rating,
           COALESCE(SUM(oi.price_paid), 0) AS revenue,
           COUNT(oi.id)                    AS sales
         FROM products p
         LEFT JOIN order_items oi ON oi.product_id = p.id
         WHERE p.seller_id = $1
         GROUP BY p.id
         ORDER BY revenue DESC
         LIMIT 5`,
        [seller_id]
      ),

      // 5 most recent sales
      query(
        `SELECT
           o.id AS order_id, o.created_at,
           oi.price_paid,
           p.title AS product_title, p.slug AS product_slug,
           u.name AS buyer_name, u.username AS buyer_username
         FROM order_items oi
         JOIN orders o  ON o.id  = oi.order_id
         JOIN products p ON p.id = oi.product_id
         JOIN users u    ON u.id = o.buyer_id
         WHERE oi.seller_id = $1 AND o.status = 'completed'
         ORDER BY o.created_at DESC
         LIMIT 5`,
        [seller_id]
      ),
    ]);

    res.json({
      revenue:      Number(revenue.rows[0].total_revenue),
      totalSales:   Number(revenue.rows[0].total_sales),
      uniqueBuyers: Number(revenue.rows[0].unique_buyers),
      published:    Number(products.rows[0].published),
      drafts:       Number(products.rows[0].drafts),
      totalDownloads: Number(products.rows[0].total_downloads),
      totalViews:   Number(products.rows[0].total_views),
      topProducts:  topProducts.rows,
      recentSales:  recentOrders.rows,
    });
  } catch (err) { next(err); }
}

// ─── SELLER ANALYTICS (deeper trends, for /dashboard/analytics) ─────────────

/**
 * GET /api/seller/analytics
 * 30-day revenue/sales trend (zero-filled), category breakdown, order status
 * mix, and lifetime conversion rate for the logged-in seller.
 */
export async function getSellerAnalytics(req, res, next) {
  try {
    const seller_id = req.user.id;

    const [trend, categories, statusMix, totals] = await Promise.all([
      // Daily revenue/sales for the last 30 days, zero-filled for empty days.
      query(
        `WITH days AS (
           SELECT generate_series(current_date - interval '29 days', current_date, interval '1 day')::date AS day
         ),
         sales AS (
           SELECT o.created_at::date AS day, oi.price_paid
           FROM order_items oi
           JOIN orders o ON o.id = oi.order_id
           WHERE oi.seller_id = $1 AND o.status = 'completed'
             AND o.created_at >= current_date - interval '29 days'
         )
         SELECT days.day,
                COALESCE(SUM(sales.price_paid), 0) AS revenue,
                COUNT(sales.price_paid)             AS sales
         FROM days
         LEFT JOIN sales ON sales.day = days.day
         GROUP BY days.day
         ORDER BY days.day`,
        [seller_id]
      ),

      // Revenue by category (top 6).
      query(
        `SELECT COALESCE(c.name, 'Uncategorized') AS category,
                COALESCE(SUM(oi.price_paid), 0)    AS revenue,
                COUNT(oi.id)                        AS sales
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id AND o.status = 'completed'
         JOIN products p ON p.id = oi.product_id
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE oi.seller_id = $1
         GROUP BY c.name
         ORDER BY revenue DESC
         LIMIT 6`,
        [seller_id]
      ),

      // Order status mix (completed / refunded / pending / failed) touching this seller.
      query(
        `SELECT o.status, COUNT(DISTINCT o.id) AS count
         FROM orders o
         JOIN order_items oi ON oi.order_id = o.id
         WHERE oi.seller_id = $1
         GROUP BY o.status`,
        [seller_id]
      ),

      // Lifetime views/downloads for conversion rate.
      query(
        `SELECT COALESCE(SUM(view_count), 0) AS total_views,
                COALESCE(SUM(download_count), 0) AS total_downloads
         FROM products WHERE seller_id = $1`,
        [seller_id]
      ),
    ]);

    const totalViews = Number(totals.rows[0].total_views);
    const totalDownloads = Number(totals.rows[0].total_downloads);

    res.json({
      dailyRevenue: trend.rows.map(r => ({
        day: r.day,
        revenue: Number(r.revenue),
        sales: Number(r.sales),
      })),
      categoryBreakdown: categories.rows.map(r => ({
        category: r.category,
        revenue: Number(r.revenue),
        sales: Number(r.sales),
      })),
      statusBreakdown: statusMix.rows.map(r => ({ status: r.status, count: Number(r.count) })),
      totalViews,
      totalDownloads,
      conversionRate: totalViews > 0 ? Number(((totalDownloads / totalViews) * 100).toFixed(1)) : 0,
    });
  } catch (err) { next(err); }
}

// ─── SELLER'S OWN PRODUCTS ────────────────────────────────────────────────────

/**
 * GET /api/seller/products
 * Lists the logged-in seller's products (all statuses).
 */
export async function getSellerProducts(req, res, next) {
  try {
    const seller_id = req.user.id;
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);

    const conditions = ["p.seller_id = $1"];
    const params = [seller_id];

    if (status) {
      params.push(status);
      conditions.push(`p.status = $${params.length}`);
    }

    const where = `WHERE ${conditions.join(" AND ")}`;
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT
         p.id, p.title, p.slug, p.status, p.price, p.compare_price,
         p.product_type, p.software, p.thumbnail_url,
         p.download_count, p.view_count, p.average_rating, p.review_count,
         p.created_at, p.updated_at,
         c.name AS category_name,
         COALESCE(SUM(oi.price_paid), 0) AS revenue,
         COUNT(oi.id) AS sales_count
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       ${where}
       GROUP BY p.id, c.name
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({ products: result.rows });
  } catch (err) { next(err); }
}

// ─── PUBLIC CREATOR PROFILE ───────────────────────────────────────────────────

/**
 * GET /api/seller/profile/:username
 * Public profile page data — products + stats.
 */
export async function getCreatorProfile(req, res, next) {
  try {
    const { username } = req.params;

    const userResult = await query(
      `SELECT id, name, username, avatar_url, cover_url, bio,
              role, is_verified, created_at
       FROM users WHERE username = $1`,
      [username]
    );

    if (!userResult.rows.length) {
      return res.status(404).json({ error: "Creator not found." });
    }

    const creator = userResult.rows[0];

    const [products, stats] = await Promise.all([
      query(
        `SELECT p.id, p.title, p.slug, p.price, p.compare_price,
                p.thumbnail_url, p.product_type, p.software,
                p.download_count, p.average_rating, p.review_count,
                p.is_featured, p.created_at,
                p.seller_id,
                u.name AS seller_name, u.username AS seller_username,
                u.is_verified AS seller_verified,
                c.name AS category_name, c.slug AS category_slug
         FROM products p
         JOIN users u ON u.id = p.seller_id
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE p.seller_id = $1 AND p.status = 'published'
         ORDER BY p.download_count DESC`,
        [creator.id]
      ),
      query(
        `SELECT
           COUNT(DISTINCT p.id)                         AS product_count,
           COALESCE(SUM(p.download_count), 0)          AS total_downloads,
           COALESCE(AVG(NULLIF(p.average_rating,0)),0) AS avg_rating,
           (SELECT COUNT(*) FROM follows WHERE following_id = $1) AS follower_count,
           (SELECT COUNT(*) FROM follows WHERE follower_id = $1)  AS following_count
         FROM products p
         WHERE p.seller_id = $1 AND p.status = 'published'`,
        [creator.id]
      ),
    ]);

    res.json({
      creator,
      products: products.rows,
      stats: {
        productCount:   Number(stats.rows[0].product_count),
        totalDownloads: Number(stats.rows[0].total_downloads),
        avgRating:      Number(stats.rows[0].avg_rating).toFixed(1),
        followerCount:  Number(stats.rows[0].follower_count),
        followingCount: Number(stats.rows[0].following_count),
      },
    });
  } catch (err) { next(err); }
}
