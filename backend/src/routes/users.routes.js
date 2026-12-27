import { Router } from "express";
import { getMe, updateMe, toggleFollow, checkFollow, listFollowers, listFollowing, checkAvailability } from "../controllers/users.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.get("/availability",         checkAvailability);
router.get("/me",                   requireAuth, getMe);
router.patch("/me",                 requireAuth, updateMe);
router.post("/follow/:userId",      requireAuth, toggleFollow);
router.get("/follow/:userId/check", requireAuth, checkFollow);
router.get("/followers",            requireAuth, listFollowers);
router.get("/following",            requireAuth, listFollowing);
export default router;
