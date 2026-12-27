import { Router } from "express";
import {
  listPublishedPosts, getPublishedPost,
  listAllPosts, getPostForEdit, createPost, updatePost, deletePost,
} from "../controllers/blog.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

// Public
router.get("/posts",             listPublishedPosts);
router.get("/posts/:slug",       getPublishedPost);

// Admin
router.get("/admin",             requireAuth, requireRole("admin"), listAllPosts);
router.get("/admin/:id",         requireAuth, requireRole("admin"), getPostForEdit);
router.post("/",                 requireAuth, requireRole("admin"), createPost);
router.patch("/:id",             requireAuth, requireRole("admin"), updatePost);
router.delete("/:id",            requireAuth, requireRole("admin"), deletePost);

export default router;
