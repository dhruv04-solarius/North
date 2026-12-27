import { Router } from "express";
import { getMyGamification, getUserGamification, getLeaderboard } from "../controllers/gamification.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.get("/mine",             requireAuth, getMyGamification);
router.get("/leaderboard",      getLeaderboard);
router.get("/:userId",          getUserGamification);
export default router;
