import { query } from "../config/db.js";
import slugify from "../utils/slugify.js";

// ─── PUBLIC ─────────────────────────────────────────────────────────────────

/** GET /api/blog/posts — published only. ?q= */
export async function listPublishedPosts(req, res, next) {
  try {
    const { q, page = 1, limit = 12 } = req.query;
    const params = [];
    const conditions = ["status = 'published'"];
    if (q) { params.push(`%${q}%`); conditions.push(`(title ILIKE $${params.length} OR excerpt ILIKE $${params.length})`); }

    const where = `WHERE ${conditions.join(" AND ")}`;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT bp.id, bp.title, bp.slug, bp.excerpt, bp.cover_image_url, bp.published_at,
              u.name AS author_name, u.username AS author_username, u.avatar_url AS author_avatar
       FROM blog_posts bp JOIN users u ON u.id = bp.author_id
       ${where}
       ORDER BY bp.published_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await query(`SELECT COUNT(*) AS total FROM blog_posts ${where}`, params.slice(0, -2));
    res.json({ posts: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/** GET /api/blog/posts/:slug — published only */
export async function getPublishedPost(req, res, next) {
  try {
    const result = await query(
      `SELECT bp.*, u.name AS author_name, u.username AS author_username, u.avatar_url AS author_avatar
       FROM blog_posts bp JOIN users u ON u.id = bp.author_id
       WHERE bp.slug = $1 AND bp.status = 'published'`,
      [req.params.slug]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Post not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

// ─── ADMIN ─────────────────────────────────────────────────────────────────────

/** GET /api/blog/admin — all statuses */
export async function listAllPosts(req, res, next) {
  try {
    const result = await query(
      `SELECT bp.id, bp.title, bp.slug, bp.status, bp.published_at, bp.created_at,
              u.name AS author_name
       FROM blog_posts bp JOIN users u ON u.id = bp.author_id
       ORDER BY bp.created_at DESC`
    );
    res.json({ posts: result.rows });
  } catch (err) { next(err); }
}

/** GET /api/blog/admin/:id — full record for editing */
export async function getPostForEdit(req, res, next) {
  try {
    const result = await query("SELECT * FROM blog_posts WHERE id = $1", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: "Post not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** POST /api/blog — admin only */
export async function createPost(req, res, next) {
  try {
    const { title, excerpt, content, coverImageUrl, status = "draft" } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: "Title is required." });
    if (!content?.trim()) return res.status(400).json({ error: "Content is required." });

    let base = slugify(title), slug = base, attempt = 0;
    while (true) {
      const ex = await query("SELECT id FROM blog_posts WHERE slug = $1", [slug]);
      if (!ex.rows.length) break;
      slug = `${base}-${++attempt}`;
    }

    const result = await query(
      `INSERT INTO blog_posts (author_id, title, slug, excerpt, content, cover_image_url, status, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        req.user.id, title.trim(), slug, excerpt?.trim() || null, content.trim(),
        coverImageUrl?.trim() || null, status, status === "published" ? new Date() : null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/blog/:id — admin only */
export async function updatePost(req, res, next) {
  try {
    const { id } = req.params;
    const { title, excerpt, content, coverImageUrl, status } = req.body;

    const existing = await query("SELECT status, published_at FROM blog_posts WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Post not found." });

    const fields = [];
    const values = [];
    if (title !== undefined)         { values.push(title.trim());              fields.push(`title=$${values.length}`); }
    if (excerpt !== undefined)       { values.push(excerpt?.trim() || null);   fields.push(`excerpt=$${values.length}`); }
    if (content !== undefined)       { values.push(content.trim());            fields.push(`content=$${values.length}`); }
    if (coverImageUrl !== undefined) { values.push(coverImageUrl?.trim() || null); fields.push(`cover_image_url=$${values.length}`); }
    if (status !== undefined) {
      values.push(status); fields.push(`status=$${values.length}`);
      // First time a post goes live, stamp published_at; keep it stable after that.
      if (status === "published" && !existing.rows[0].published_at) {
        values.push(new Date()); fields.push(`published_at=$${values.length}`);
      }
    }
    if (!fields.length) return res.status(400).json({ error: "Nothing to update." });

    values.push(id);
    const result = await query(`UPDATE blog_posts SET ${fields.join(",")} WHERE id=$${values.length} RETURNING *`, values);
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** DELETE /api/blog/:id — admin only */
export async function deletePost(req, res, next) {
  try {
    const result = await query("DELETE FROM blog_posts WHERE id = $1 RETURNING id", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: "Post not found." });
    res.json({ success: true });
  } catch (err) { next(err); }
}
