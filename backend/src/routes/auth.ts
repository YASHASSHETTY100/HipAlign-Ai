import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { signToken } from "../utils/jwt.js";
import { ApiError } from "../utils/apiError.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

const authSchema = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  password: z.string().min(8).max(64),
});

const registerSchema = authSchema.extend({
  role: z.nativeEnum(Role).optional(),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.COOKIE_SECURE,
  maxAge: 8 * 60 * 60 * 1000,
};

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, "Invalid registration payload");
    }

    const { email, password, role } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, "Email already in use");
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        password: hash,
        role: role ?? Role.TECHNICIAN,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_REGISTERED",
        resource: "auth",
        metadata: { email: user.email },
      },
    });

    const token = signToken({ sub: user.id, role: user.role });
    res.cookie(env.COOKIE_NAME, token, cookieOptions);

    return res.status(201).json({
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = authSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, "Invalid login payload");
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt) {
      throw new ApiError(401, "Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, "Invalid credentials");
    }

    const token = signToken({ sub: user.id, role: user.role });
    res.cookie(env.COOKIE_NAME, token, cookieOptions);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_LOGIN",
        resource: "auth",
      },
    });

    return res.json({
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/logout", authMiddleware, async (req, res, next) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: "USER_LOGOUT",
        resource: "auth",
      },
    });

    res.clearCookie(env.COOKIE_NAME, cookieOptions);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

router.get("/me", authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, email: true, role: true, createdAt: true },
    });

    if (!user) {
      throw new ApiError(401, "Session invalid");
    }

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
});

export default router;
