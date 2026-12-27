import { Router } from "express";
import { listNotifications, markAllRead, markRead, deleteNotification } from "../controllers/notifications.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.get("/",              listNotifications);
router.patch("/read-all",    markAllRead);
router.patch("/:id/read",    markRead);
router.delete("/:id",        deleteNotification);
export default router;
