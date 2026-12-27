import { Router } from "express";
import { createBundle, getBundleItems, listMyBundles, deleteBundle } from "../controllers/bundles.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();
router.post("/",           requireAuth, requireRole("seller", "admin"), createBundle);
router.get("/mine",        requireAuth, requireRole("seller", "admin"), listMyBundles);
router.get("/:id/items",   getBundleItems);
router.delete("/:id",      requireAuth, requireRole("seller", "admin"), deleteBundle);
export default router;
