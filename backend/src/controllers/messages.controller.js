import { query } from "../config/db.js";

/**
 * Returns [smaller, larger] uuid string pair. Postgres's UUID byte-ordering
 * matches JS string ordering for the standard lowercase-with-dashes form
 * that Postgres always returns, so a plain string sort is safe here.
 */
function sortPair(a, b) {
  return a < b ? [a, b] : [b, a];
}

function otherUserExpr(meParamIndex) {
  return `CASE WHEN c.user_one_id = $${meParamIndex} THEN c.user_two_id ELSE c.user_one_id END`;
}

const UNREAD_SUBQUERY = (meIdx) => `(
  SELECT COUNT(*) FROM messages m
  WHERE m.conversation_id = c.id
    AND m.sender_id <> $${meIdx}
    AND m.created_at > COALESCE(
      CASE WHEN c.user_one_id = $${meIdx} THEN c.user_one_last_read_at ELSE c.user_two_last_read_at END,
      '-infinity'
    )
)`;

/**
 * GET /api/messages/conversations
 * All conversation threads for the current user, newest activity first.
 */
export async function listConversations(req, res, next) {
  try {
    const meId = req.user.id;
    const result = await query(
      `SELECT
         c.id, c.product_id, c.last_message, c.last_message_sender_id,
         c.last_message_at, c.created_at,
         ${otherUserExpr(1)} AS other_id,
         ou.name AS other_name, ou.username AS other_username,
         ou.avatar_url AS other_avatar, ou.role AS other_role,
         p.title AS product_title, p.slug AS product_slug, p.thumbnail_url AS product_thumbnail,
         ${UNREAD_SUBQUERY(1)} AS unread_count
       FROM conversations c
       JOIN users ou ON ou.id = ${otherUserExpr(1)}
       LEFT JOIN products p ON p.id = c.product_id
       WHERE c.user_one_id = $1 OR c.user_two_id = $1
       ORDER BY c.last_message_at DESC NULLS LAST, c.created_at DESC`,
      [meId]
    );
    res.json({ conversations: result.rows });
  } catch (err) { next(err); }
}

/**
 * GET /api/messages/unread-count
 * Total unread messages across every conversation — powers the header badge.
 */
export async function unreadCount(req, res, next) {
  try {
    const meId = req.user.id;
    const result = await query(
      `SELECT COALESCE(SUM(unread), 0) AS total FROM (
         SELECT ${UNREAD_SUBQUERY(1)} AS unread
         FROM conversations c
         WHERE c.user_one_id = $1 OR c.user_two_id = $1
       ) t`,
      [meId]
    );
    res.json({ unreadCount: parseInt(result.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/**
 * POST /api/messages/start
 * body: { recipientId, productId?, body? }
 * Finds or creates the thread with `recipientId`, optionally tagging it with
 * a product for context and sending an opening message in the same call.
 */
export async function startConversation(req, res, next) {
  try {
    const meId = req.user.id;
    const { recipientId, productId, body } = req.body;

    if (!recipientId) return res.status(400).json({ error: "recipientId is required." });
    if (recipientId === meId) return res.status(400).json({ error: "You cannot message yourself." });

    const recipient = await query("SELECT id, name, username, avatar_url, role FROM users WHERE id = $1", [recipientId]);
    if (!recipient.rows.length) return res.status(404).json({ error: "User not found." });

    const [userOneId, userTwoId] = sortPair(meId, recipientId);

    let convo = await query(
      "SELECT * FROM conversations WHERE user_one_id = $1 AND user_two_id = $2",
      [userOneId, userTwoId]
    );

    if (!convo.rows.length) {
      convo = await query(
        `INSERT INTO conversations (user_one_id, user_two_id, product_id)
         VALUES ($1, $2, $3) RETURNING *`,
        [userOneId, userTwoId, productId || null]
      );
    } else if (productId && !convo.rows[0].product_id) {
      // Tag an existing empty thread with the product that prompted this message.
      convo = await query(
        "UPDATE conversations SET product_id = $1 WHERE id = $2 RETURNING *",
        [productId, convo.rows[0].id]
      );
    }

    const conversation = convo.rows[0];

    if (body?.trim()) {
      await sendMessageInternal(conversation.id, meId, recipientId, body.trim(), req.user.name);
    }

    res.status(201).json({ conversationId: conversation.id });
  } catch (err) { next(err); }
}

/**
 * GET /api/messages/conversations/:id
 * Thread metadata + up to 200 most recent messages (ascending). Marks the
 * thread read for the requester as a side effect.
 */
export async function getThread(req, res, next) {
  try {
    const meId = req.user.id;
    const { id } = req.params;

    const convoResult = await query(
      `SELECT c.*,
              ${otherUserExpr(2)} AS other_id,
              ou.name AS other_name, ou.username AS other_username,
              ou.avatar_url AS other_avatar, ou.role AS other_role,
              p.title AS product_title, p.slug AS product_slug, p.thumbnail_url AS product_thumbnail
       FROM conversations c
       JOIN users ou ON ou.id = ${otherUserExpr(2)}
       LEFT JOIN products p ON p.id = c.product_id
       WHERE c.id = $1 AND (c.user_one_id = $2 OR c.user_two_id = $2)`,
      [id, meId]
    );
    if (!convoResult.rows.length) return res.status(404).json({ error: "Conversation not found." });
    const conversation = convoResult.rows[0];

    const messages = await query(
      `SELECT id, sender_id, body, created_at FROM messages
       WHERE conversation_id = $1 ORDER BY created_at ASC LIMIT 200`,
      [id]
    );

    // Mark read for whichever side of the pair the requester is.
    await query(
      `UPDATE conversations SET
         user_one_last_read_at = CASE WHEN user_one_id = $2 THEN now() ELSE user_one_last_read_at END,
         user_two_last_read_at = CASE WHEN user_two_id = $2 THEN now() ELSE user_two_last_read_at END
       WHERE id = $1`,
      [id, meId]
    );

    res.json({ conversation, messages: messages.rows });
  } catch (err) { next(err); }
}

/**
 * POST /api/messages/conversations/:id
 * body: { body }
 */
export async function postMessage(req, res, next) {
  try {
    const meId = req.user.id;
    const { id } = req.params;
    const { body } = req.body;

    if (!body?.trim()) return res.status(400).json({ error: "Message body is required." });

    const convoResult = await query(
      "SELECT * FROM conversations WHERE id = $1 AND (user_one_id = $2 OR user_two_id = $2)",
      [id, meId]
    );
    if (!convoResult.rows.length) return res.status(404).json({ error: "Conversation not found." });
    const conversation = convoResult.rows[0];
    const recipientId = conversation.user_one_id === meId ? conversation.user_two_id : conversation.user_one_id;

    const message = await sendMessageInternal(id, meId, recipientId, body.trim(), req.user.name);
    res.status(201).json({ message });
  } catch (err) { next(err); }
}

/** Shared insert + conversation bump + notification, used by start & post. */
async function sendMessageInternal(conversationId, senderId, recipientId, body, senderName) {
  const inserted = await query(
    `INSERT INTO messages (conversation_id, sender_id, body)
     VALUES ($1, $2, $3) RETURNING id, sender_id, body, created_at`,
    [conversationId, senderId, body]
  );

  await query(
    `UPDATE conversations SET last_message = $2, last_message_sender_id = $3, last_message_at = now()
     WHERE id = $1`,
    [conversationId, body.slice(0, 140), senderId]
  );

  await query(
    `INSERT INTO notifications (user_id, type, title, body, link)
     VALUES ($1, 'new_message', $2, $3, $4)`,
    [recipientId, `${senderName} sent you a message`, body.slice(0, 140), `/dashboard/messages/${conversationId}`]
  ).catch(() => {});

  return inserted.rows[0];
}
