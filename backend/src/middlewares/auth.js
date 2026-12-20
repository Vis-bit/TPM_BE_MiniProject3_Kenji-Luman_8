import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { HttpError } from "./errors.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    throw new HttpError(401, "Please log in");
  }

  try {
    const payload = jwt.verify(match[1], config.jwtSecret);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    throw new HttpError(
      401,
      "Invalid or expired session. Please log in again.",
    );
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new HttpError(403, "You do not have access to this feature");
    }
    next();
  };
}
