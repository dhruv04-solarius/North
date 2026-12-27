import { Router } from "express";
import {
  createTicket, listMyTickets, listAllTickets, getTicket, replyToTicket, updateTicketStatus,
} from "../controllers/support.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.post("/tickets",              createTicket);
router.get("/tickets/mine",          listMyTickets);
router.get("/tickets/all",           requireRole("admin"), listAllTickets);
router.get("/tickets/:id",           getTicket);
router.post("/tickets/:id/reply",    replyToTicket);
router.patch("/tickets/:id/status",  requireRole("admin"), updateTicketStatus);
export default router;
