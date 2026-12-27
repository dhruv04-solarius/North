import { Router } from "express";
import { getCart, getCartCount, checkCart, addToCart, removeFromCart, clearCart } from "../controllers/cart.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.get("/",                    getCart);
router.get("/count",               getCartCount);
router.get("/:productId/check",    checkCart);
router.post("/:productId",         addToCart);
router.delete("/:productId",       removeFromCart);
router.delete("/",                 clearCart);
export default router;
