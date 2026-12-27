import { Router } from "express";
import { listReviews, createReview, deleteReview } from "../controllers/reviews.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/:productId",    listReviews);
router.post("/:productId",   requireAuth, createReview);
router.delete("/:productId", requireAuth, deleteReview);

export default router;
