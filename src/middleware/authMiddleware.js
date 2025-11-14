import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { Role } from "../models/Role.js";

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // attach user minimal info
    const user = await User.findByPk(payload.id, { include: Role });
    if (!user) return res.status(401).json({ message: "Invalid token user" });
    req.user = { id: user.id, name: user.name, role: user.Role ? user.Role.name : null };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
