import { query, pool } from "../config/db.js";

// ─── PUBLIC: GET COURSE CURRICULUM ────────────────────────────────────────────

/**
 * GET /api/courses/:productId/curriculum
 * Returns sections + lessons for a course.
 * Preview lessons are always visible; full content only for enrolled users.
 */
export async function getCurriculum(req, res, next) {
  try {
    const { productId } = req.params;
    const userId = req.user?.id || null;

    // Check enrollment (or if user is the seller)
    let isEnrolled = false;
    if (userId) {
      const enrolled = await query(
        `SELECT 1 FROM enrollments WHERE user_id = $1 AND product_id = $2
         UNION
         SELECT 1 FROM products WHERE id = $2 AND seller_id = $1`,
        [userId, productId]
      );
      isEnrolled = enrolled.rows.length > 0;
    }

    const sections = await query(
      `SELECT id, title, sort_order FROM course_sections
       WHERE product_id = $1 ORDER BY sort_order`,
      [productId]
    );

    const lessons = await query(
      `SELECT l.id, l.section_id, l.title, l.type, l.duration_sec,
              l.is_preview, l.sort_order,
              ${isEnrolled ? "l.content," : "CASE WHEN l.is_preview THEN l.content ELSE NULL END AS content,"}
              COALESCE(lp.completed, FALSE) AS completed,
              COALESCE(lp.watched_sec, 0)  AS watched_sec
       FROM course_lessons l
       LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $2
       WHERE l.product_id = $1
       ORDER BY l.section_id, l.sort_order`,
      [productId, userId]
    );

    // Group lessons under sections
    const lessonsMap = {};
    for (const lesson of lessons.rows) {
      if (!lessonsMap[lesson.section_id]) lessonsMap[lesson.section_id] = [];
      lessonsMap[lesson.section_id].push(lesson);
    }

    const curriculum = sections.rows.map(s => ({
      ...s,
      lessons: lessonsMap[s.id] || [],
    }));

    // Progress summary
    let progress = null;
    if (isEnrolled && userId) {
      const total   = lessons.rows.length;
      const done    = lessons.rows.filter(l => l.completed).length;
      progress = { total, completed: done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
    }

    res.json({ curriculum, isEnrolled, progress });
  } catch (err) { next(err); }
}

// ─── ENROLL ───────────────────────────────────────────────────────────────────

/**
 * POST /api/courses/:productId/enroll
 * Enrolls the logged-in user if they have purchased the course.
 */
export async function enrollCourse(req, res, next) {
  try {
    const { productId } = req.params;
    const userId = req.user.id;

    // Verify purchase
    const purchased = await query(
      `SELECT 1 FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.product_id = $1 AND o.buyer_id = $2 AND o.status = 'completed'`,
      [productId, userId]
    );

    if (!purchased.rows.length) {
      return res.status(403).json({ error: "Please purchase this course before enrolling." });
    }

    const result = await query(
      `INSERT INTO enrollments (user_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO UPDATE SET enrolled_at = now()
       RETURNING *`,
      [userId, productId]
    );

    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

// ─── PROGRESS ─────────────────────────────────────────────────────────────────

/**
 * PATCH /api/courses/:productId/lessons/:lessonId/progress
 * Body: { completed?: boolean, watched_sec?: number }
 */
export async function updateProgress(req, res, next) {
  try {
    const { productId, lessonId } = req.params;
    const userId = req.user.id;
    const { completed = false, watched_sec = 0 } = req.body;

    // Upsert progress
    await query(
      `INSERT INTO lesson_progress (user_id, lesson_id, product_id, completed, watched_sec, updated_at)
       VALUES ($1, $2, $3, $4, $5, now())
       ON CONFLICT (user_id, lesson_id)
       DO UPDATE SET completed = $4, watched_sec = $5, updated_at = now()`,
      [userId, Number(lessonId), productId, completed, Number(watched_sec)]
    );

    // Check if course is now 100% complete
    const stats = await query(
      `SELECT
         COUNT(*) AS total,
         COUNT(*) FILTER (WHERE lp.completed = TRUE) AS done
       FROM course_lessons cl
       LEFT JOIN lesson_progress lp ON lp.lesson_id = cl.id AND lp.user_id = $1
       WHERE cl.product_id = $2`,
      [userId, productId]
    );

    const { total, done } = stats.rows[0];
    const pct = total > 0 ? Math.round((Number(done) / Number(total)) * 100) : 0;

    // Mark enrollment complete when 100%
    if (pct === 100) {
      await query(
        `UPDATE enrollments SET completed_at = COALESCE(completed_at, now())
         WHERE user_id = $1 AND product_id = $2`,
        [userId, productId]
      ).catch(() => {});
    }

    res.json({ pct, completed_at: pct === 100 ? new Date().toISOString() : null });
  } catch (err) { next(err); }
}

// ─── SELLER: MANAGE CURRICULUM ────────────────────────────────────────────────

/**
 * PUT /api/courses/:productId/curriculum
 * Full curriculum replace — seller sends sections + lessons array.
 */
export async function saveCurriculum(req, res, next) {
  const client = await pool.connect();
  try {
    const { productId } = req.params;
    const sellerId = req.user.id;
    const { sections = [] } = req.body;

    // Verify ownership
    const product = await client.query(
      "SELECT id FROM products WHERE id = $1 AND seller_id = $2",
      [productId, sellerId]
    );
    if (!product.rows.length) return res.status(403).json({ error: "Forbidden." });

    await client.query("BEGIN");

    // Delete existing curriculum
    await client.query("DELETE FROM course_sections WHERE product_id = $1", [productId]);

    // Re-insert sections + lessons
    for (let si = 0; si < sections.length; si++) {
      const sec = sections[si];
      const secResult = await client.query(
        `INSERT INTO course_sections (product_id, title, sort_order)
         VALUES ($1, $2, $3) RETURNING id`,
        [productId, sec.title, si]
      );
      const sectionId = secResult.rows[0].id;

      const lessons = sec.lessons || [];
      for (let li = 0; li < lessons.length; li++) {
        const l = lessons[li];
        await client.query(
          `INSERT INTO course_lessons (section_id, product_id, title, type, content, duration_sec, is_preview, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [sectionId, productId, l.title, l.type || "video", l.content || null,
           l.duration_sec ? Number(l.duration_sec) : null, l.is_preview || false, li]
        );
      }
    }

    await client.query("COMMIT");
    res.json({ success: true, sections: sections.length });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally { client.release(); }
}

// ─── ENROLLED COURSES (for dashboard) ────────────────────────────────────────

/**
 * GET /api/courses/enrolled
 * Returns all courses the logged-in user is enrolled in, with progress.
 */
export async function getEnrolled(req, res, next) {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT
         p.id, p.title, p.slug, p.thumbnail_url, p.description,
         u.name AS seller_name, u.username AS seller_username,
         e.enrolled_at, e.completed_at,
         (SELECT COUNT(*) FROM course_lessons cl WHERE cl.product_id = p.id) AS total_lessons,
         (SELECT COUNT(*) FROM lesson_progress lp
          WHERE lp.product_id = p.id AND lp.user_id = $1 AND lp.completed = TRUE) AS done_lessons
       FROM enrollments e
       JOIN products p ON p.id = e.product_id
       JOIN users u ON u.id = p.seller_id
       WHERE e.user_id = $1
       ORDER BY e.enrolled_at DESC`,
      [userId]
    );

    const courses = result.rows.map(r => ({
      ...r,
      pct: Number(r.total_lessons) > 0
        ? Math.round((Number(r.done_lessons) / Number(r.total_lessons)) * 100)
        : 0,
    }));

    res.json({ courses });
  } catch (err) { next(err); }
}
