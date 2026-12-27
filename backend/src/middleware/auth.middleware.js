import { auth } from "../config/auth.js";

export async function requireAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) return res.status(401).json({ error: "Unauthorized — please sign in." });
    if (session.user.isSuspended) return res.status(403).json({ error: "Your account has been suspended. Contact support if you believe this is a mistake." });
    req.user = session.user;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

/**
 * Attaches req.user when a valid session is present, but never blocks the
 * request when it isn't — for routes that are public but personalize their
 * response for a logged-in viewer (e.g. "have I already applied to this?").
 */
export async function optionalAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    req.user = session?.user || null;
  } catch {
    req.user = null;
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: "Forbidden." });
    next();
  };
}
