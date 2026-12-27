import { Router } from "express";
import { createCoupon, listMyCoupons, updateCoupon, deleteCoupon, validateCoupon } from "../controllers/coupons.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();
router.post("/",          requireAuth, requireRole("seller", "admin"), createCoupon);
router.get("/mine",       requireAuth, requireRole("seller", "admin"), listMyCoupons);
router.patch("/:id",      requireAuth, requireRole("seller", "admin"), updateCoupon);
router.delete("/:id",     requireAuth, requireRole("seller", "admin"), deleteCoupon);
router.post("/validate",  requireAuth, validateCoupon);
export default router;
