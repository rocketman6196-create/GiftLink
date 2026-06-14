import jwt from "jsonwebtoken";
import { findUserById, publicUser } from "./store.js";

const secret = process.env.JWT_SECRET || "giftlink-development-secret";

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, secret, { expiresIn: "2h" });
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required." });
  try {
    const payload = jwt.verify(token, secret);
    const user = await findUserById(payload.sub);
    if (!user) return res.status(401).json({ error: "Invalid token." });
    req.user = publicUser(user);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token." });
  }
}
