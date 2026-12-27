import { query } from "../config/db.js";
import slugify from "../utils/slugify.js";

export async function listProducts(req, res, next) {
  try {
    const { category, type, software, q, min_price, max_price,
            sort = "newest", page = 1, limit = 20, free, featured } = req.query;

    const params = [];
    const conditions = ["p.status = 'published'"];

    if (category)         { params.push(category);      conditions.push(`c.slug = $${params.length}`); }
    if (type)             { params.push(type);           conditions.push(`p.product_type = $${params.length}`); }
    if (software)         { params.push(software);       conditions.push(`p.software = $${params.length}`); }
    if (free === "true")  {                              conditions.push(`p.price = 0`); }
    if (min_price)        { params.push(Number(min_price)); conditions.push(`p.price >= $${params.length}`); }
    if (max_price)        { params.push(Number(max_price)); conditions.push(`p.price <= $${params.length}`); }
    if (featured === "true") {                           conditions.push(`p.is_featured = TRUE`); }
    if (q) {
      params.push(q);
      conditions.push(`to_tsvector('english', coalesce(p.title,'') || ' ' || coalesce(p.description,'')) @@ plainto_tsquery('english', $${params.length})`);
    }

    const ORDER_MAP = {
      newest: "p.created_at DESC", popular: "p.download_count DESC",
      price_asc: "p.price ASC",    price_desc: "p.price DESC",
      rating: "p.average_rating DESC",
    };
    const orderBy = ORDER_MAP[sort] || ORDER_MAP.newest;
    const pageSize = Math.min(50, Number(limit));
    const offset   = (Math.max(1, Number(page)) - 1) * pageSize;
    const where    = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    params.push(pageSize, offset);
    const [dataResult, countResult] = await Promise.all([
      query(`SELECT p.id,p.title,p.slug,p.price,p.compare_price,p.thumbnail_url,
                    p.preview_url,p.product_type,p.software,p.license,
                    p.download_count,p.average_rating,p.review_count,
                    p.is_featured,p.created_at,
                    u.id AS seller_id,u.name AS seller_name,
                    u.username AS seller_username,u.avatar_url AS seller_avatar,
                    u.is_verified AS seller_verified,
                    c.name AS category_name,c.slug AS category_slug
             FROM products p
             JOIN users u ON u.id = p.seller_id
             LEFT JOIN categories c ON c.id = p.category_id
             ${where} ORDER BY ${orderBy}
             LIMIT $${params.length-1} OFFSET $${params.length}`, params),
      query(`SELECT COUNT(*) AS total FROM products p
             JOIN users u ON u.id = p.seller_id
             LEFT JOIN categories c ON c.id = p.category_id ${where}`,
            params.slice(0, -2)),
    ]);

    res.json({
      products: dataResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        page: Number(page), limit: pageSize,
        pages: Math.ceil(parseInt(countResult.rows[0].total) / pageSize),
      },
    });
  } catch (err) { next(err); }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const seller_id = req.user.id;

    const result = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = $1 AND (p.seller_id = $2 OR $3 = 'admin')`,
      [id, seller_id, req.user.role]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

export async function getProduct(req, res, next) {
  try {
    const { slug } = req.params;
    const result = await query(
      `SELECT p.*,u.id AS seller_id,u.name AS seller_name,
              u.username AS seller_username,u.avatar_url AS seller_avatar,
              u.bio AS seller_bio,u.is_verified AS seller_verified,
              c.name AS category_name,c.slug AS category_slug
       FROM products p
       JOIN users u ON u.id = p.seller_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = $1 AND p.status = 'published'`, [slug]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Product not found." });

    const product = result.rows[0];
    query("UPDATE products SET view_count = view_count + 1 WHERE id = $1", [product.id]).catch(() => {});
    const images = await query(
      "SELECT url,alt,sort_order FROM product_images WHERE product_id=$1 ORDER BY sort_order", [product.id]
    );
    product.images = images.rows;
    res.json(product);
  } catch (err) { next(err); }
}

export async function createProduct(req, res, next) {
  try {
    const seller_id = req.user.id;
    const { title, description, product_type="other", software="any", license="personal",
            price=0, compare_price, category_id, thumbnail_url, preview_url,
            file_url, file_size_bytes, version="1.0", tags=[], status="draft", faq=[] } = req.body;

    if (!title?.trim()) return res.status(400).json({ error: "Title is required." });

    let base = slugify(title), slug = base, attempt = 0;
    while (true) {
      const ex = await query("SELECT id FROM products WHERE slug=$1", [slug]);
      if (!ex.rows.length) break;
      slug = `${base}-${++attempt}`;
    }

    const result = await query(
      `INSERT INTO products (seller_id,category_id,title,slug,description,product_type,
       software,license,price,compare_price,thumbnail_url,preview_url,file_url,
       file_size_bytes,version,tags,status,faq)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING *`,
      [seller_id, category_id||null, title.trim(), slug, description||null,
       product_type, software, license, Number(price), compare_price?Number(compare_price):null,
       thumbnail_url||null, preview_url||null, file_url||null,
       file_size_bytes?Number(file_size_bytes):null, version, tags, status, JSON.stringify(faq)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT id,seller_id FROM products WHERE id=$1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Product not found." });
    if (existing.rows[0].seller_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });

    const allowed = ["title","description","product_type","software","license","price",
      "compare_price","category_id","thumbnail_url","preview_url","file_url",
      "file_size_bytes","version","tags","status","faq"];
    const updates = [], values = [];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        const value = key === "faq" ? JSON.stringify(req.body[key]) : req.body[key];
        values.push(value); updates.push(`${key}=$${values.length}`);
      }
    }
    if (!updates.length) return res.status(400).json({ error: "No valid fields." });
    values.push(id);
    const result = await query(`UPDATE products SET ${updates.join(",")} WHERE id=$${values.length} RETURNING *`, values);
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await query("SELECT id,seller_id FROM products WHERE id=$1", [id]);
    if (!existing.rows.length) return res.status(404).json({ error: "Product not found." });
    if (existing.rows[0].seller_id !== req.user.id && req.user.role !== "admin")
      return res.status(403).json({ error: "Forbidden." });
    await query("DELETE FROM products WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) { next(err); }
}

export async function listCategories(req, res, next) {
  try {
    const result = await query("SELECT * FROM categories ORDER BY sort_order ASC");
    res.json(result.rows);
  } catch (err) { next(err); }
}
