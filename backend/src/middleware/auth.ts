import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import { env } from "../config/env.js";
import { verifyToken } from "../utils/jwt.js";
import { ApiError } from "../utils/apiError.js";

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.replace("Bearer ", "")
    : undefined;

  const token = req.cookies?.[env.COOKIE_NAME] ?? bearer;
  if (!token) {
    return next(new ApiError(401, "Authentication required"));
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role as Role };
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};
