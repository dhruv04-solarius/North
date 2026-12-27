import { Router } from "express";
import { listConversations, unreadCount, startConversation, getThread, postMessage } from "../controllers/messages.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.get("/conversations",       listConversations);
router.get("/unread-count",        unreadCount);
router.post("/start",              startConversation);
router.get("/conversations/:id",   getThread);
router.post("/conversations/:id",  postMessage);
export default router;
