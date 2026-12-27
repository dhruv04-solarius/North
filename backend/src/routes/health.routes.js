import { Router } from "express";
import { pool } from "../config/db.js";
const router = Router();
router.get("/",    (req, res) => res.json({ status: "ok", service: "north-backend" }));
router.get("/db",  async (req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (err) { res.status(503).json({ status: "error", message: err.message }); }
});
export default router;
