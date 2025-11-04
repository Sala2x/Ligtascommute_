import jwt from "jsonwebtoken";
import { env } from "../lib/env.js";

export function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, env.JWT_SECRET); // { id, role }
    next();
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
}

export const requireAdmin = (req, res, next) =>
  req.user?.role === "ADMIN" ? next() : res.status(403).json({ error: "Forbidden (admin only)" });
