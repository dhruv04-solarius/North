import { query } from "../config/db.js";

/**
 * Levels are XP thresholds, not a stored column — this keeps gamification
 * a pure read-side feature with zero writes into orders/reviews/courses/
 * follows, so it can never drift out of sync with the real activity data.
 */
const LEVELS = [
  { level: 1, title: "Newcomer",      minXp: 0 },
  { level: 2, title: "Contributor",   minXp: 100 },
  { level: 3, title: "Rising Editor", minXp: 300 },
  { level: 4, title: "Pro Editor",    minXp: 700 },
  { level: 5, title: "Elite Creator", minXp: 1500 },
  { level: 6, title: "Master Editor", minXp: 3000 },
  { level: 7, title: "Legend",        minXp: 6000 },
];

function levelForXp(xp) {
  const current = [...LEVELS].reverse().find(l => xp >= l.minXp);
  const idx = LEVELS.indexOf(current);
  const next = LEVELS[idx + 1] || null;
  return {
    level: current.level,
    title: current.title,
    xp,
    nextLevelXp: next ? next.minXp : null,
    progress: next ? Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100) : 100,
  };
}

const BADGE_DEFS = [
  { slug: "first_sale",         name: "First Sale",         icon: "Sparkles",      test: s => s.salesCount >= 1 },
  { slug: "rising_seller",      name: "Rising Seller",      icon: "TrendingUp",    test: s => s.salesCount >= 10 },
  { slug: "top_seller",         name: "Top Seller",         icon: "Trophy",        test: s => s.salesCount >= 100 },
  { slug: "prolific_creator",   name: "Prolific Creator",   icon: "Layers",        test: s => s.productsPublished >= 10 },
  { slug: "thousand_downloads", name: "1K Downloads",       icon: "Download",      test: s => s.downloadsTotal >= 1000 },
  { slug: "five_star_creator",  name: "5-Star Creator",     icon: "Star",          test: s => s.avgRating >= 4.8 && s.reviewCount >= 10 },
  { slug: "verified_creator",   name: "Verified Creator",   icon: "ShieldCheck",   test: s => s.isVerified },
  { slug: "community_favorite", name: "Community Favorite", icon: "Heart",         test: s => s.followerCount >= 50 },
  { slug: "mentor",             name: "Mentor",             icon: "GraduationCap", test: s => s.courseEnrollmentsTaught >= 10 },
  { slug: "collaborator",       name: "Collaborator",       icon: "Users",         test: s => s.jobsAccepted >= 1 },
];

async function computeStats(userId) {
  const [sales, products, followers, coursesCompleted, coursesTaught, jobsAccepted, userRow] = await Promise.all([
    query(
      `SELECT COUNT(*) AS sales_count FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.seller_id = $1 AND o.status = 'completed'`,
      [userId]
    ),
    query(
      `SELECT COUNT(*) AS published, COALESCE(SUM(download_count),0) AS downloads,
              COALESCE(AVG(NULLIF(average_rating,0)),0) AS avg_rating, COALESCE(SUM(review_count),0) AS review_count
       FROM products WHERE seller_id = $1 AND status = 'published'`,
      [userId]
    ),
    query(`SELECT COUNT(*) AS count FROM follows WHERE following_id = $1`, [userId]),
    query(
      `SELECT COUNT(*) AS count FROM enrollments WHERE user_id = $1 AND completed_at IS NOT NULL`,
      [userId]
    ),
    query(
      `SELECT COUNT(e.id) AS count FROM enrollments e
       JOIN products p ON p.id = e.product_id
       WHERE p.seller_id = $1`,
      [userId]
    ),
    query(
      `SELECT COUNT(*) AS count FROM job_applications WHERE applicant_id = $1 AND status = 'accepted'`,
      [userId]
    ),
    query(`SELECT is_verified FROM users WHERE id = $1`, [userId]),
  ]);

  if (!userRow.rows.length) return null;

  const stats = {
    salesCount:              Number(sales.rows[0].sales_count),
    productsPublished:       Number(products.rows[0].published),
    downloadsTotal:          Number(products.rows[0].downloads),
    avgRating:               Number(products.rows[0].avg_rating),
    reviewCount:             Number(products.rows[0].review_count),
    followerCount:           Number(followers.rows[0].count),
    coursesCompleted:        Number(coursesCompleted.rows[0].count),
    courseEnrollmentsTaught: Number(coursesTaught.rows[0].count),
    jobsAccepted:            Number(jobsAccepted.rows[0].count),
    isVerified:              userRow.rows[0].is_verified,
  };

  const xp = Math.round(
    stats.salesCount * 10 +
    stats.productsPublished * 15 +
    stats.downloadsTotal * 1 +
    stats.reviewCount * 3 +
    stats.followerCount * 2 +
    stats.coursesCompleted * 20 +
    stats.jobsAccepted * 15
  );

  const badges = BADGE_DEFS.filter(b => b.test(stats)).map(({ slug, name, icon }) => ({ slug, name, icon }));

  return { stats, xp, ...levelForXp(xp), badges };
}

/** GET /api/gamification/mine */
export async function getMyGamification(req, res, next) {
  try {
    const result = await computeStats(req.user.id);
    res.json(result);
  } catch (err) { next(err); }
}

/** GET /api/gamification/:userId — public, for creator profile pages */
export async function getUserGamification(req, res, next) {
  try {
    const result = await computeStats(req.params.userId);
    if (!result) return res.status(404).json({ error: "User not found." });
    res.json(result);
  } catch (err) { next(err); }
}

/** GET /api/gamification/leaderboard — top 20 creators by XP */
export async function getLeaderboard(req, res, next) {
  try {
    // Same weights as computeStats(), expressed in SQL so ranking is a single
    // query instead of looping computeStats() per user (which would be N+1
    // queries against every seller on the platform).
    const result = await query(
      `SELECT u.id, u.name, u.username, u.avatar_url, u.is_verified,
         ROUND(
           COALESCE(sales.count, 0) * 10 +
           COALESCE(prod.published, 0) * 15 +
           COALESCE(prod.downloads, 0) * 1 +
           COALESCE(prod.review_count, 0) * 3 +
           COALESCE(followers.count, 0) * 2 +
           COALESCE(completed.count, 0) * 20 +
           COALESCE(accepted.count, 0) * 15
         ) AS xp
       FROM users u
       LEFT JOIN LATERAL (
         SELECT COUNT(*) AS count FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE oi.seller_id = u.id AND o.status = 'completed'
       ) sales ON true
       LEFT JOIN LATERAL (
         SELECT COUNT(*) AS published, COALESCE(SUM(download_count),0) AS downloads,
                COALESCE(SUM(review_count),0) AS review_count
         FROM products WHERE seller_id = u.id AND status = 'published'
       ) prod ON true
       LEFT JOIN LATERAL (
         SELECT COUNT(*) AS count FROM follows WHERE following_id = u.id
       ) followers ON true
       LEFT JOIN LATERAL (
         SELECT COUNT(*) AS count FROM enrollments WHERE user_id = u.id AND completed_at IS NOT NULL
       ) completed ON true
       LEFT JOIN LATERAL (
         SELECT COUNT(*) AS count FROM job_applications WHERE applicant_id = u.id AND status = 'accepted'
       ) accepted ON true
       WHERE u.role IN ('seller','agency')
       ORDER BY xp DESC
       LIMIT 20`
    );

    const leaderboard = result.rows.map(r => ({
      id: r.id, name: r.name, username: r.username, avatar_url: r.avatar_url, is_verified: r.is_verified,
      ...levelForXp(Number(r.xp)),
    }));
    res.json({ leaderboard });
  } catch (err) { next(err); }
}
