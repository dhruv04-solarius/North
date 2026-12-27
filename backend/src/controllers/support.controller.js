import { query } from "../config/db.js";

/** POST /api/support/tickets — body: { subject, category, body } */
export async function createTicket(req, res, next) {
  try {
    const { subject, category = "other", body } = req.body;
    if (!subject?.trim()) return res.status(400).json({ error: "Subject is required." });
    if (!body?.trim()) return res.status(400).json({ error: "Please describe your issue." });

    const ticketResult = await query(
      `INSERT INTO support_tickets (user_id, subject, category) VALUES ($1,$2,$3) RETURNING *`,
      [req.user.id, subject.trim(), category]
    );
    const ticket = ticketResult.rows[0];

    await query(
      `INSERT INTO support_ticket_messages (ticket_id, sender_id, body, is_staff_reply)
       VALUES ($1,$2,$3,false)`,
      [ticket.id, req.user.id, body.trim()]
    );

    res.status(201).json(ticket);
  } catch (err) { next(err); }
}

/** GET /api/support/tickets/mine */
export async function listMyTickets(req, res, next) {
  try {
    const result = await query(
      `SELECT t.*,
         (SELECT body FROM support_ticket_messages m WHERE m.ticket_id = t.id ORDER BY m.created_at DESC LIMIT 1) AS last_message
       FROM support_tickets t
       WHERE t.user_id = $1
       ORDER BY t.updated_at DESC`,
      [req.user.id]
    );
    res.json({ tickets: result.rows });
  } catch (err) { next(err); }
}

/** GET /api/support/tickets/all — admin only. ?status=&category=&q= */
export async function listAllTickets(req, res, next) {
  try {
    const { status, category, q, page = 1, limit = 20 } = req.query;
    const params = [];
    const conditions = [];

    if (status)   { params.push(status);       conditions.push(`t.status = $${params.length}`); }
    if (category) { params.push(category);     conditions.push(`t.category = $${params.length}`); }
    if (q)        { params.push(`%${q}%`);     conditions.push(`t.subject ILIKE $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT t.*, u.name AS user_name, u.username AS user_username, u.email AS user_email
       FROM support_tickets t
       JOIN users u ON u.id = t.user_id
       ${where}
       ORDER BY t.status = 'open' DESC, t.updated_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await query(`SELECT COUNT(*) AS total FROM support_tickets t ${where}`, params.slice(0, -2));

    res.json({ tickets: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/** GET /api/support/tickets/:id — owner or admin only */
export async function getTicket(req, res, next) {
  try {
    const { id } = req.params;
    const ticketResult = await query(
      `SELECT t.*, u.name AS user_name, u.username AS user_username
       FROM support_tickets t JOIN users u ON u.id = t.user_id
       WHERE t.id = $1`,
      [id]
    );
    if (!ticketResult.rows.length) return res.status(404).json({ error: "Ticket not found." });
    const ticket = ticketResult.rows[0];

    if (ticket.user_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const messages = await query(
      `SELECT m.id, m.body, m.is_staff_reply, m.created_at, m.sender_id,
              u.name AS sender_name, u.avatar_url AS sender_avatar
       FROM support_ticket_messages m JOIN users u ON u.id = m.sender_id
       WHERE m.ticket_id = $1 ORDER BY m.created_at ASC`,
      [id]
    );

    res.json({ ticket, messages: messages.rows });
  } catch (err) { next(err); }
}

/** POST /api/support/tickets/:id/reply — owner or admin only */
export async function replyToTicket(req, res, next) {
  try {
    const { id } = req.params;
    const { body } = req.body;
    if (!body?.trim()) return res.status(400).json({ error: "Message is required." });

    const ticketResult = await query("SELECT user_id, subject, status FROM support_tickets WHERE id = $1", [id]);
    if (!ticketResult.rows.length) return res.status(404).json({ error: "Ticket not found." });
    const ticket = ticketResult.rows[0];
    const isStaff = req.user.role === "admin";

    if (ticket.user_id !== req.user.id && !isStaff)
      return res.status(403).json({ error: "Forbidden." });

    const messageResult = await query(
      `INSERT INTO support_ticket_messages (ticket_id, sender_id, body, is_staff_reply)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [id, req.user.id, body.trim(), isStaff]
    );

    // A staff reply moves an open ticket to in_progress; a user replying to
    // a resolved/closed ticket reopens it — either way, touch updated_at.
    let nextStatus = ticket.status;
    if (isStaff && ticket.status === "open") nextStatus = "in_progress";
    if (!isStaff && ["resolved", "closed"].includes(ticket.status)) nextStatus = "open";
    await query("UPDATE support_tickets SET status = $1, updated_at = now() WHERE id = $2", [nextStatus, id]);

    const notifyUserId = isStaff ? ticket.user_id : null; // only notify the ticket owner when staff replies
    if (notifyUserId) {
      query(
        `INSERT INTO notifications (user_id, type, title, body, link)
         VALUES ($1, 'ticket_reply', $2, $3, $4)`,
        [notifyUserId, `Support replied: "${ticket.subject}"`, body.trim().slice(0, 140), `/dashboard/support/${id}`]
      ).catch(() => {});
    }

    res.status(201).json(messageResult.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/support/tickets/:id/status — admin only. body: { status } */
export async function updateTicketStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["open", "in_progress", "resolved", "closed"].includes(status))
      return res.status(400).json({ error: "Invalid status." });

    const result = await query(
      "UPDATE support_tickets SET status = $1, updated_at = now() WHERE id = $2 RETURNING *",
      [status, id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Ticket not found." });

    query(
      `INSERT INTO notifications (user_id, type, title, body, link)
       VALUES ($1, 'ticket_status', $2, $3, $4)`,
      [result.rows[0].user_id, `Ticket status updated: "${result.rows[0].subject}"`, `Now marked as ${status.replace("_"," ")}`, `/dashboard/support/${id}`]
    ).catch(() => {});

    res.json(result.rows[0]);
  } catch (err) { next(err); }
}
