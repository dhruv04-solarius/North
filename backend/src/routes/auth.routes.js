import { Router } from "express";
import { auth } from "../config/auth.js";
import { toNodeHandler } from "better-auth/node";
const router = Router();
router.all("/*", toNodeHandler(auth));
export default router;
