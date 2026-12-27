import { Router } from "express";
import { listPosts, getPost, createPost, deletePost, createReply, votePost } from "../controllers/community.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.get("/",           listPosts);
router.get("/:id",        getPost);
router.post("/",          requireAuth, createPost);
router.delete("/:id",     requireAuth, deletePost);
router.post("/:id/reply", requireAuth, createReply);
router.post("/:id/vote",  requireAuth, votePost);
export default router;
