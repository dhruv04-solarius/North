import { query } from "../config/db.js";

/**
 * GET /api/users/availability?email=&username=
 * Public — lets the register form give a specific "already taken" message
 * before ever calling signUp, instead of surfacing Better Auth's generic
 * "Failed to create user" when the underlying unique-constraint insert fails.
 */
export async function checkAvailability(req, res, next) {
  try {
    const { email, username } = req.query;
    const result = { emailTaken: false, usernameTaken: false };

    if (email) {
      const r = await query("SELECT 1 FROM users WHERE email = $1", [email.toLowerCase().trim()]);
      result.emailTaken = r.rows.length > 0;
    }
    if (username) {
      const r = await query("SELECT 1 FROM users WHERE username = $1", [username.toLowerCase().trim()]);
      result.usernameTaken = r.rows.length > 0;
    }
    res.json(result);
  } catch (err) { next(err); }
}

/**
 * GET /api/users/me
 * Returns the logged-in user's full profile.
 */
export async function getMe(req, res, next) {
  try {
    const result = await query(
      `SELECT id, email, name, username, role, avatar_url, cover_url,
              bio, is_verified, email_verified, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "User not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/**
 * PATCH /api/users/me
 * Update name, username, bio, avatar_url, cover_url.
 */
export async function updateMe(req, res, next) {
  try {
    const { name, username, bio, avatar_url, cover_url } = req.body;
    const updates = [], values = [];

    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ error: "Name cannot be empty." });
      values.push(name.trim()); updates.push(`name = $${values.length}`);
    }
    if (username !== undefined) {
      if (!/^[a-z0-9_]{3,30}$/.test(username))
        return res.status(400).json({ error: "Username must be 3–30 chars: lowercase letters, numbers, underscores." });
      // Check uniqueness
      const taken = await query("SELECT id FROM users WHERE username = $1 AND id <> $2", [username, req.user.id]);
      if (taken.rows.length) return res.status(409).json({ error: "Username already taken." });
      values.push(username); updates.push(`username = $${values.length}`);
    }
    if (bio       !== undefined) { values.push(bio || null);       updates.push(`bio = $${values.length}`); }
    if (avatar_url !== undefined) { values.push(avatar_url || null); updates.push(`avatar_url = $${values.length}`); }
    if (cover_url  !== undefined) { values.push(cover_url || null);  updates.push(`cover_url = $${values.length}`); }

    if (!updates.length) return res.status(400).json({ error: "No valid fields to update." });

    values.push(req.user.id);
    const result = await query(
      `UPDATE users SET ${updates.join(",")} WHERE id = $${values.length}
       RETURNING id, email, name, username, role, avatar_url, cover_url, bio, is_verified`,
      values
    );
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/**
 * POST /api/users/follow/:userId — toggle follow
 */
export async function toggleFollow(req, res, next) {
  try {
    const follower_id  = req.user.id;
    const following_id = req.params.userId;

    if (follower_id === following_id)
      return res.status(400).json({ error: "You cannot follow yourself." });

    const existing = await query(
      "SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2",
      [follower_id, following_id]
    );

    if (existing.rows.length) {
      await query("DELETE FROM follows WHERE follower_id = $1 AND following_id = $2", [follower_id, following_id]);
      res.json({ following: false });
    } else {
      await query(
        "INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [follower_id, following_id]
      );
      // Notify the followed user
      await query(
        `INSERT INTO notifications (user_id, type, title, link)
         VALUES ($1, 'new_follower', $2, $3)`,
        [following_id, `${req.user.name} started following you`, `/u/${req.user.username}`]
      ).catch(() => {});
      res.json({ following: true });
    }
  } catch (err) { next(err); }
}

/**
 * GET /api/users/follow/:userId/check
 */
export async function checkFollow(req, res, next) {
  try {
    const result = await query(
      "SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2",
      [req.user.id, req.params.userId]
    );
    res.json({ following: result.rows.length > 0 });
  } catch (err) { next(err); }
}

/**
 * GET /api/users/followers
 * People who follow the logged-in user.
 */
export async function listFollowers(req, res, next) {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.username, u.avatar_url, u.role, u.is_verified, f.created_at AS followed_at,
              EXISTS(SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = u.id) AS following_back
       FROM follows f
       JOIN users u ON u.id = f.follower_id
       WHERE f.following_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ followers: result.rows });
  } catch (err) { next(err); }
}

/**
 * GET /api/users/following
 * People the logged-in user follows.
 */
export async function listFollowing(req, res, next) {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.username, u.avatar_url, u.role, u.is_verified, f.created_at AS followed_at
       FROM follows f
       JOIN users u ON u.id = f.following_id
       WHERE f.follower_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ following: result.rows });
  } catch (err) { next(err); }
}
