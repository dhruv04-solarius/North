import { Router } from "express";
import crypto from "node:crypto";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Signs one direct browser-to-Cloudinary image upload. The API secret never leaves the server.
router.post("/signature", requireAuth, (req, res) => {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !apiKey || !secret) {
    return res.status(503).json({ error: "Uploads are not set up. Add the Cloudinary keys to backend/.env and restart." });
  }
  const params = { allowed_formats: "jpg,jpeg,png,webp", folder: `north/thumbnails/${req.user.id}`, timestamp: Math.floor(Date.now() / 1000) };
  const toSign = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join("&");
  const signature = crypto.createHash("sha1").update(toSign + secret).digest("hex");
  res.json({ url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`, fields: { ...params, api_key: apiKey, signature } });
});

export default router;
