import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import healthRoutes       from "./routes/health.routes.js";
import authRoutes         from "./routes/auth.routes.js";
import productRoutes      from "./routes/products.routes.js";
import orderRoutes        from "./routes/orders.routes.js";
import sellerRoutes       from "./routes/seller.routes.js";
import reviewRoutes       from "./routes/reviews.routes.js";
import userRoutes         from "./routes/users.routes.js";
import notificationRoutes from "./routes/notifications.routes.js";
import communityRoutes    from "./routes/community.routes.js";
import coursesRoutes      from "./routes/courses.routes.js";
import messagesRoutes     from "./routes/messages.routes.js";
import jobsRoutes         from "./routes/jobs.routes.js";
import couponsRoutes      from "./routes/coupons.routes.js";
import bundlesRoutes      from "./routes/bundles.routes.js";
import adminRoutes        from "./routes/admin.routes.js";
import gamificationRoutes from "./routes/gamification.routes.js";
import cartRoutes         from "./routes/cart.routes.js";
import supportRoutes      from "./routes/support.routes.js";
import blogRoutes         from "./routes/blog.routes.js";
import uploadRoutes from "./routes/uploads.routes.js";

dotenv.config();
const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.use("/api/health",        healthRoutes);
app.use("/api/auth",          authRoutes);
app.use("/api/uploads",  uploadRoutes);
app.use("/api/products",      productRoutes);
app.use("/api/orders",        orderRoutes);
app.use("/api/seller",        sellerRoutes);
app.use("/api/reviews",       reviewRoutes);
app.use("/api/users",         userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/community",     communityRoutes);
app.use("/api/courses",       coursesRoutes);
app.use("/api/messages",      messagesRoutes);
app.use("/api/jobs",          jobsRoutes);
app.use("/api/coupons",       couponsRoutes);
app.use("/api/bundles",       bundlesRoutes);
app.use("/api/admin",         adminRoutes);
app.use("/api/gamification",  gamificationRoutes);
app.use("/api/cart",          cartRoutes);
app.use("/api/support",       supportRoutes);
app.use("/api/blog",          blogRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
  console.error("[error]", err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

export default app;
