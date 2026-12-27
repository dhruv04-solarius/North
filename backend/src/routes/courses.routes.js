import { Router } from "express";
import {
  getCurriculum, enrollCourse, updateProgress,
  saveCurriculum, getEnrolled,
} from "../controllers/courses.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public / optional auth
router.get("/enrolled",                                    requireAuth, getEnrolled);
router.get("/:productId/curriculum",                       getCurriculum);

// Enrolled user
router.post("/:productId/enroll",                          requireAuth, enrollCourse);
router.patch("/:productId/lessons/:lessonId/progress",     requireAuth, updateProgress);

// Seller
router.put("/:productId/curriculum",                       requireAuth, saveCurriculum);

export default router;
