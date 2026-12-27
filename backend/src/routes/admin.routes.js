import { Router } from "express";
import {
  getOverview,
  listUsers, updateUserRole, toggleUserVerified, toggleUserSuspended,
  listAllProducts, updateProductStatusAdmin, toggleProductFeatured, deleteProductAdmin,
  createCategory, updateCategory, deleteCategory,
  listAllOrders,
} from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/overview",                    getOverview);

router.get("/users",                       listUsers);
router.patch("/users/:id/role",            updateUserRole);
router.patch("/users/:id/verified",        toggleUserVerified);
router.patch("/users/:id/suspend",         toggleUserSuspended);

router.get("/products",                    listAllProducts);
router.patch("/products/:id/status",       updateProductStatusAdmin);
router.patch("/products/:id/featured",     toggleProductFeatured);
router.delete("/products/:id",             deleteProductAdmin);

router.post("/categories",                 createCategory);
router.patch("/categories/:id",            updateCategory);
router.delete("/categories/:id",           deleteCategory);

router.get("/orders",                      listAllOrders);

export default router;
