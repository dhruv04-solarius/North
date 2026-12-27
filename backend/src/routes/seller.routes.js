import { Router } from "express";
import { getSellerStats, getSellerProducts, getCreatorProfile, getSellerAnalytics } from "../controllers/seller.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

// Protected — logged-in seller only
router.get("/stats",     requireAuth, requireRole("seller", "admin"), getSellerStats);
router.get("/analytics", requireAuth, requireRole("seller", "admin"), getSellerAnalytics);
router.get("/products",  requireAuth, getSellerProducts);

// Public — creator profile page
router.get("/profile/:username", getCreatorProfile);

export default router;
