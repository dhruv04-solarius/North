import { query } from "../config/db.js";

// ─── POSTS ────────────────────────────────────────────────────────────────────

export async function listPosts(req, res, next) {
  try {
    const { category, q, sort = "newest", page = 1, limit = 20 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    const params = [];
    const conditions = [];

    if (category) { params.push(category); conditions.push(`p.category = $${params.length}`); }
    if (q) {
      params.push(q);
      conditions.push(`to_tsvector('english', p.title || ' ' || p.body) @@ plainto_tsquery('english', $${params.length})`);
    }

    const ORDER = {
      newest:  "p.created_at DESC",
      popular: "p.upvotes DESC, p.created_at DESC",
      active:  "p.reply_count DESC, p.created_at DESC",
    };
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT p.id, p.category, p.title, p.body, p.tags,
              p.upvotes, p.view_count, p.reply_count, p.is_pinned, p.created_at,
              u.id AS author_id, u.name AS author_name,
              u.username AS author_username, u.avatar_url AS author_avatar,
              u.is_verified AS author_verified
       FROM community_posts p
       JOIN users u ON u.id = p.author_id
       ${where}
       ORDER BY p.is_pinned DESC, ${ORDER[sort] || ORDER.newest}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countResult = await query(
      `SELECT COUNT(*) AS total FROM community_posts p ${where}`,
      params.slice(0, -2)
    );

    res.json({
      posts: result.rows,
      total: parseInt(countResult.rows[0].total),
    });
  } catch (err) { next(err); }
}

export async function getPost(req, res, next) {
  try {
    const { id } = req.params;

    const postResult = await query(
      `SELECT p.*,
              u.id AS author_id, u.name AS author_name,
              u.username AS author_username, u.avatar_url AS author_avatar,
              u.is_verified AS author_verified
       FROM community_posts p
       JOIN users u ON u.id = p.author_id
       WHERE p.id = $1`,
      [id]
    );

    if (!postResult.rows.length) return res.status(404).json({ error: "Post not found." });

    // Increment view count
    query("UPDATE community_posts SET view_count = view_count + 1 WHERE id = $1", [id]).catch(() => {});

    const repliesResult = await query(
      `SELECT r.id, r.body, r.upvotes, r.created_at,
              u.id AS author_id, u.name AS author_name,
              u.username AS author_username, u.avatar_url AS author_avatar,
              u.is_verified AS author_verified
       FROM post_replies r
       JOIN users u ON u.id = r.author_id
       WHERE r.post_id = $1
       ORDER BY r.created_at ASC`,
      [id]
    );

    res.json({ post: postResult.rows[0], replies: repliesResult.rows });
  } catch (err) { next(err); }
}

export async function createPost(req, res, next) {
  try {
    const { title, body, category = "question", tags = [] } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: "Title is required." });
    if (!body?.trim())  return res.status(400).json({ error: "Body is required." });

    const result = await query(
      `INSERT INTO community_posts (author_id, category, title, body, tags)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, category, title.trim(), body.trim(), tags]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

export async function deletePost(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT author_id FROM community_posts WHERE id = $1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Post not found." });
    if (existing.rows[0].author_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });
    await query("DELETE FROM community_posts WHERE id = $1", [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

// ─── REPLIES ─────────────────────────────────────────────────────────────────

export async function createReply(req, res, next) {
  try {
    const { id: post_id } = req.params;
    const { body } = req.body;
    if (!body?.trim()) return res.status(400).json({ error: "Reply cannot be empty." });

    const result = await query(
      `INSERT INTO post_replies (post_id, author_id, body)
       VALUES ($1, $2, $3) RETURNING *`,
      [post_id, req.user.id, body.trim()]
    );

    // Notify the post author
    const post = await query("SELECT author_id, title FROM community_posts WHERE id = $1", [post_id]);
    if (post.rows.length && post.rows[0].author_id !== req.user.id) {
      query(
        `INSERT INTO notifications (user_id, type, title, link)
         VALUES ($1, 'system', $2, $3)`,
        [post.rows[0].author_id, `${req.user.name} replied to your post`, `/community/${post_id}`]
      ).catch(() => {});
    }

    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

// ─── VOTING ───────────────────────────────────────────────────────────────────

export async function votePost(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const existing = await query(
      "SELECT 1 FROM post_votes WHERE user_id = $1 AND post_id = $2", [user_id, id]
    );

    if (existing.rows.length) {
      await query("DELETE FROM post_votes WHERE user_id = $1 AND post_id = $2", [user_id, id]);
      await query("UPDATE community_posts SET upvotes = GREATEST(0, upvotes - 1) WHERE id = $1", [id]);
      res.json({ voted: false });
    } else {
      await query("INSERT INTO post_votes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user_id, id]);
      await query("UPDATE community_posts SET upvotes = upvotes + 1 WHERE id = $1", [id]);
      res.json({ voted: true });
    }
  } catch (err) { next(err); }
}
