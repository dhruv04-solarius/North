import { query } from "../config/db.js";

/**
 * GET /api/notifications
 * Returns the user's notifications, newest first.
 */
export async function listNotifications(req, res, next) {
  try {
    const { page = 1, limit = 30 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [notifications, unread] = await Promise.all([
      query(
        `SELECT id, type, title, body, link, is_read, created_at
         FROM notifications
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, Number(limit), offset]
      ),
      query(
        "SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND is_read = FALSE",
        [req.user.id]
      ),
    ]);

    res.json({
      notifications: notifications.rows,
      unreadCount: parseInt(unread.rows[0].count),
    });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/notifications/read-all
 * Marks all notifications as read.
 */
export async function markAllRead(req, res, next) {
  try {
    await query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE",
      [req.user.id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/notifications/:id/read
 * Marks a single notification as read.
 */
export async function markRead(req, res, next) {
  try {
    await query(
      "UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
}

/**
 * DELETE /api/notifications/:id
 */
export async function deleteNotification(req, res, next) {
  try {
    await query(
      "DELETE FROM notifications WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
}
