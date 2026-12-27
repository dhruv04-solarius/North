import { query, pool } from "../config/db.js";
import { evaluateCoupon } from "./coupons.controller.js";

export async function createOrder(req, res, next) {
  const client = await pool.connect();
  try {
    const { product_ids = [], coupon_code } = req.body;
    const buyer_id = req.user.id;
    if (!product_ids.length) return res.status(400).json({ error: "No products specified." });

    const placeholders = product_ids.map((_, i) => `$${i + 1}`).join(",");
    const productRows = await client.query(
      `SELECT id,seller_id,title,price,file_url,license,product_type FROM products
       WHERE id IN (${placeholders}) AND status='published'`, product_ids
    );
    if (!productRows.rows.length) return res.status(404).json({ error: "No valid products found." });

    const ownProduct = productRows.rows.find((p) => p.seller_id === buyer_id);
    if (ownProduct) return res.status(400).json({ error: "You cannot purchase your own product." });

    const alreadyBought = await client.query(
      `SELECT oi.product_id FROM order_items oi
       JOIN orders o ON o.id=oi.order_id
       WHERE o.buyer_id=$1 AND o.status='completed' AND oi.product_id=ANY($2::uuid[])`,
      [buyer_id, product_ids]
    );
    if (alreadyBought.rows.length)
      return res.status(400).json({ error: "You already own one or more of these products." });

    const subtotal = productRows.rows.reduce((sum, p) => sum + Number(p.price), 0);

    // Re-validate the coupon server-side — never trust a discount computed
    // client-side, even if the /validate preview already checked it.
    let discount = 0;
    let coupon = null;
    if (coupon_code) {
      const evaluation = await evaluateCoupon(coupon_code, product_ids, client);
      if (!evaluation.valid) return res.status(400).json({ error: evaluation.error });
      discount = evaluation.discount;
      coupon = evaluation.coupon;
    }
    const total = Math.max(0, subtotal - discount);

    // Bundles unlock their constituent products too — resolve those now,
    // before opening the transaction, so a lookup failure doesn't leave a
    // half-written order.
    const bundleIds = productRows.rows.filter(p => p.product_type === "bundle").map(p => p.id);
    let bundleContents = [];
    if (bundleIds.length) {
      const items = await client.query(
        `SELECT bi.bundle_id, p.id, p.seller_id, p.title, p.file_url, p.license
         FROM bundle_items bi JOIN products p ON p.id = bi.product_id
         WHERE bi.bundle_id = ANY($1::uuid[])`,
        [bundleIds]
      );
      bundleContents = items.rows;
    }

    await client.query("BEGIN");
    const orderResult = await client.query(
      `INSERT INTO orders (buyer_id,status,payment_method,subtotal,discount,total,coupon_code)
       VALUES ($1,'completed','demo',$2,$3,$4,$5) RETURNING *`,
      [buyer_id, subtotal, discount, total, coupon ? coupon.code : null]
    );
    const order = orderResult.rows[0];

    for (const product of productRows.rows) {
      // Coupons apply proportionally when multiple products are in one
      // order; with today's single-product checkout this is just price_paid = price - discount.
      const share = subtotal > 0 ? Number(product.price) / subtotal : 0;
      const pricePaid = Math.max(0, Number(product.price) - discount * share);

      await client.query(
        `INSERT INTO order_items (order_id,product_id,seller_id,price_paid,license)
         VALUES ($1,$2,$3,$4,$5)`,
        [order.id, product.id, product.seller_id, Math.round(pricePaid * 100) / 100, product.license]
      );
      await client.query(
        "UPDATE products SET download_count=download_count+1 WHERE id=$1", [product.id]
      );
      await client.query(
        "INSERT INTO downloads (user_id,product_id,order_id) VALUES ($1,$2,$3)",
        [buyer_id, product.id, order.id]
      );

      // Bundle purchase — grant access to every included product too.
      for (const item of bundleContents.filter(i => i.bundle_id === product.id)) {
        await client.query(
          "INSERT INTO downloads (user_id,product_id,order_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
          [buyer_id, item.id, order.id]
        );
        await client.query(
          "UPDATE products SET download_count=download_count+1 WHERE id=$1", [item.id]
        );
      }
    }

    if (coupon) {
      await client.query("UPDATE coupons SET used_count = used_count + 1 WHERE id = $1", [coupon.id]);
    }

    await client.query("COMMIT");
    res.status(201).json({ order, message: "Purchase successful! Your downloads are ready." });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
}

export async function listOrders(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    const result = await query(
      `SELECT o.id,o.status,o.total,o.payment_method,o.created_at,
              json_agg(json_build_object(
                'product_id',oi.product_id,'title',p.title,'slug',p.slug,
                'thumbnail',p.thumbnail_url,'price_paid',oi.price_paid,
                'seller_name',u.name,'file_url',p.file_url
              ) ORDER BY oi.created_at) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id=o.id
       JOIN products p ON p.id=oi.product_id
       JOIN users u ON u.id=oi.seller_id
       WHERE o.buyer_id=$1
       GROUP BY o.id ORDER BY o.created_at DESC LIMIT $2 OFFSET $3`,
      [req.user.id, Number(limit), offset]
    );
    res.json({ orders: result.rows });
  } catch (err) { next(err); }
}

export async function getOrder(req, res, next) {
  try {
    const result = await query(
      `SELECT o.*,json_agg(json_build_object(
         'product_id',oi.product_id,'title',p.title,'slug',p.slug,
         'thumbnail',p.thumbnail_url,'price_paid',oi.price_paid,
         'license',oi.license,'seller_name',u.name,'file_url',p.file_url
       )) AS items
       FROM orders o
       JOIN order_items oi ON oi.order_id=o.id
       JOIN products p ON p.id=oi.product_id
       JOIN users u ON u.id=oi.seller_id
       WHERE o.id=$1 AND o.buyer_id=$2 GROUP BY o.id`,
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Order not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
}

export async function listDownloads(req, res, next) {
  try {
    const result = await query(
      `SELECT DISTINCT ON (p.id)
         p.id,p.title,p.slug,p.thumbnail_url,p.file_url,
         p.product_type,p.version,oi.price_paid,
         o.created_at AS purchased_at,
         u.name AS seller_name,u.username AS seller_username
       FROM order_items oi
       JOIN orders o ON o.id=oi.order_id
       JOIN products p ON p.id=oi.product_id
       JOIN users u ON u.id=oi.seller_id
       WHERE o.buyer_id=$1 AND o.status='completed'
       ORDER BY p.id,o.created_at DESC`,
      [req.user.id]
    );
    res.json({ downloads: result.rows });
  } catch (err) { next(err); }
}

export async function listWishlist(req, res, next) {
  try {
    const result = await query(
      `SELECT p.id,p.title,p.slug,p.thumbnail_url,p.price,p.compare_price,
              p.product_type,p.average_rating,p.download_count,p.software,
              u.name AS seller_name,u.is_verified AS seller_verified,
              w.created_at AS wishlisted_at
       FROM wishlists w
       JOIN products p ON p.id=w.product_id
       JOIN users u ON u.id=p.seller_id
       WHERE w.user_id=$1 ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ wishlist: result.rows });
  } catch (err) { next(err); }
}

export async function toggleWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const user_id = req.user.id;
    const existing = await query(
      "SELECT 1 FROM wishlists WHERE user_id=$1 AND product_id=$2", [user_id, productId]
    );
    if (existing.rows.length) {
      await query("DELETE FROM wishlists WHERE user_id=$1 AND product_id=$2", [user_id, productId]);
      res.json({ wishlisted: false });
    } else {
      await query("INSERT INTO wishlists (user_id,product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [user_id, productId]);
      res.json({ wishlisted: true });
    }
  } catch (err) { next(err); }
}

export async function checkWishlist(req, res, next) {
  try {
    const result = await query(
      "SELECT 1 FROM wishlists WHERE user_id=$1 AND product_id=$2",
      [req.user.id, req.params.productId]
    );
    res.json({ wishlisted: result.rows.length > 0 });
  } catch (err) { next(err); }
}
