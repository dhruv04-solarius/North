import { query } from "../config/db.js";

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────

/** GET /api/admin/overview */
export async function getOverview(req, res, next) {
  try {
    const [users, products, orders, jobs, signupTrend] = await Promise.all([
      query(
        `SELECT role, COUNT(*) AS count FROM users GROUP BY role`
      ),
      query(
        `SELECT status, COUNT(*) AS count FROM products GROUP BY status`
      ),
      query(
        `SELECT COUNT(*) AS total_orders, COALESCE(SUM(total), 0) AS total_revenue
         FROM orders WHERE status = 'completed'`
      ),
      query(
        `SELECT COUNT(*) AS total FROM job_listings`
      ),
      query(
        `WITH days AS (
           SELECT generate_series(current_date - interval '29 days', current_date, interval '1 day')::date AS day
         )
         SELECT days.day, COUNT(u.id) AS signups
         FROM days
         LEFT JOIN users u ON u.created_at::date = days.day
         GROUP BY days.day ORDER BY days.day`
      ),
    ]);

    const usersByRole = Object.fromEntries(users.rows.map(r => [r.role, Number(r.count)]));
    const productsByStatus = Object.fromEntries(products.rows.map(r => [r.status, Number(r.count)]));

    res.json({
      totalUsers: users.rows.reduce((s, r) => s + Number(r.count), 0),
      usersByRole,
      totalProducts: products.rows.reduce((s, r) => s + Number(r.count), 0),
      productsByStatus,
      totalOrders: Number(orders.rows[0].total_orders),
      totalRevenue: Number(orders.rows[0].total_revenue),
      totalJobListings: Number(jobs.rows[0].total),
      signupTrend: signupTrend.rows.map(r => ({ day: r.day, signups: Number(r.signups) })),
    });
  } catch (err) { next(err); }
}

// ─── USERS ─────────────────────────────────────────────────────────────────────

/** GET /api/admin/users?role=&q=&page=&limit= */
export async function listUsers(req, res, next) {
  try {
    const { role, q, page = 1, limit = 20 } = req.query;
    const params = [];
    const conditions = [];

    if (role) { params.push(role); conditions.push(`role = $${params.length}`); }
    if (q) { params.push(`%${q}%`); conditions.push(`(name ILIKE $${params.length} OR username ILIKE $${params.length} OR email ILIKE $${params.length})`); }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT id, name, username, email, role, is_verified, is_suspended, created_at
       FROM users ${where}
       ORDER BY created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await query(`SELECT COUNT(*) AS total FROM users ${where}`, params.slice(0, -2));

    res.json({ users: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/** PATCH /api/admin/users/:id/role — body: { role } */
export async function updateUserRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!["buyer", "seller", "agency", "admin"].includes(role)) return res.status(400).json({ error: "Invalid role." });
    if (id === req.user.id && role !== "admin") return res.status(400).json({ error: "You can't demote yourself." });

    const result = await query("UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, username, email, role, is_verified, is_suspended, created_at", [role, id]);
    if (!result.rows.length) return res.status(404).json({ error: "User not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/admin/users/:id/verified — body: { isVerified } */
export async function toggleUserVerified(req, res, next) {
  try {
    const { id } = req.params;
    const { isVerified } = req.body;
    const result = await query("UPDATE users SET is_verified = $1 WHERE id = $2 RETURNING id, name, username, email, role, is_verified, is_suspended, created_at", [!!isVerified, id]);
    if (!result.rows.length) return res.status(404).json({ error: "User not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/admin/users/:id/suspend — body: { isSuspended } */
export async function toggleUserSuspended(req, res, next) {
  try {
    const { id } = req.params;
    const { isSuspended } = req.body;
    if (id === req.user.id) return res.status(400).json({ error: "You can't suspend yourself." });

    const result = await query("UPDATE users SET is_suspended = $1 WHERE id = $2 RETURNING id, name, username, email, role, is_verified, is_suspended, created_at", [!!isSuspended, id]);
    if (!result.rows.length) return res.status(404).json({ error: "User not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

// ─── PRODUCTS (MODERATION) ─────────────────────────────────────────────────────

/** GET /api/admin/products?status=&q=&page=&limit= */
export async function listAllProducts(req, res, next) {
  try {
    const { status, q, page = 1, limit = 20 } = req.query;
    const params = [];
    const conditions = [];

    if (status) { params.push(status); conditions.push(`p.status = $${params.length}`); }
    if (q) { params.push(`%${q}%`); conditions.push(`p.title ILIKE $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    params.push(Number(limit), offset);

    const result = await query(
      `SELECT p.id, p.title, p.slug, p.status, p.product_type, p.price, p.is_featured,
              p.download_count, p.created_at,
              u.name AS seller_name, u.username AS seller_username
       FROM products p
       JOIN users u ON u.id = p.seller_id
       ${where}
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countResult = await query(`SELECT COUNT(*) AS total FROM products p ${where}`, params.slice(0, -2));

    res.json({ products: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}

/** PATCH /api/admin/products/:id/status — body: { status } */
export async function updateProductStatusAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["draft", "published", "archived"].includes(status)) return res.status(400).json({ error: "Invalid status." });
    const result = await query("UPDATE products SET status = $1 WHERE id = $2 RETURNING *", [status, id]);
    if (!result.rows.length) return res.status(404).json({ error: "Product not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/admin/products/:id/featured — body: { isFeatured } */
export async function toggleProductFeatured(req, res, next) {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;
    const result = await query("UPDATE products SET is_featured = $1 WHERE id = $2 RETURNING *", [!!isFeatured, id]);
    if (!result.rows.length) return res.status(404).json({ error: "Product not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** DELETE /api/admin/products/:id */
export async function deleteProductAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
    if (!result.rows.length) return res.status(404).json({ error: "Product not found." });
    res.json({ success: true });
  } catch (err) { next(err); }
}

// ─── CATEGORIES ─────────────────────────────────────────────────────────────────

/** POST /api/admin/categories */
export async function createCategory(req, res, next) {
  try {
    const { name, slug, description, icon, sortOrder } = req.body;
    if (!name?.trim() || !slug?.trim()) return res.status(400).json({ error: "Name and slug are required." });

    const existing = await query("SELECT id FROM categories WHERE slug = $1", [slug.trim()]);
    if (existing.rows.length) return res.status(409).json({ error: "That slug is already taken." });

    const result = await query(
      `INSERT INTO categories (name, slug, description, icon, sort_order)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name.trim(), slug.trim(), description?.trim() || null, icon?.trim() || null, sortOrder ? parseInt(sortOrder, 10) : 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

/** PATCH /api/admin/categories/:id */
export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, icon, sortOrder } = req.body;

    const fields = [];
    const params = [];
    if (name !== undefined)       { params.push(name.trim());              fields.push(`name = $${params.length}`); }
    if (description !== undefined){ params.push(description?.trim() || null); fields.push(`description = $${params.length}`); }
    if (icon !== undefined)       { params.push(icon?.trim() || null);     fields.push(`icon = $${params.length}`); }
    if (sortOrder !== undefined)  { params.push(parseInt(sortOrder, 10) || 0); fields.push(`sort_order = $${params.length}`); }
    if (!fields.length) return res.status(400).json({ error: "Nothing to update." });

    params.push(id);
    const result = await query(`UPDATE categories SET ${fields.join(", ")} WHERE id = $${params.length} RETURNING *`, params);
    if (!result.rows.length) return res.status(404).json({ error: "Category not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

/** DELETE /api/admin/categories/:id — blocked if products still reference it */
export async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    const inUse = await query("SELECT COUNT(*) AS count FROM products WHERE category_id = $1", [id]);
    if (parseInt(inUse.rows[0].count, 10) > 0) {
      return res.status(400).json({ error: "Reassign or remove products in this category before deleting it." });
    }
    const result = await query("DELETE FROM categories WHERE id = $1 RETURNING id", [id]);
    if (!result.rows.length) return res.status(404).json({ error: "Category not found." });
    res.json({ success: true });
  } catch (err) { next(err); }
}

// ─── ORDERS (OVERSIGHT) ─────────────────────────────────────────────────────────

/** GET /api/admin/orders?page=&limit= */
export async function listAllOrders(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);

    const result = await query(
      `SELECT o.id, o.status, o.subtotal, o.discount, o.total, o.coupon_code, o.created_at,
              u.name AS buyer_name, u.username AS buyer_username,
              (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o
       JOIN users u ON u.id = o.buyer_id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [Number(limit), offset]
    );
    const countResult = await query("SELECT COUNT(*) AS total FROM orders");

    res.json({ orders: result.rows, total: parseInt(countResult.rows[0].total, 10) });
  } catch (err) { next(err); }
}
