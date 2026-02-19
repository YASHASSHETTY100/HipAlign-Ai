import { Router } from "express";
import { Role } from "@prisma/client";
import { authMiddleware } from "../middleware/auth.js";
import { requireRole } from "../middleware/role.js";
import { prisma } from "../config/prisma.js";

const router = Router();

router.get("/history", authMiddleware, async (req, res, next) => {
  try {
    const items = await prisma.aIResult.findMany({
      where: {
        deletedAt: null,
        xrayImage: {
          deletedAt: null,
          uploadedById: req.user!.role === Role.ADMIN ? undefined : req.user!.id,
        },
      },
      include: {
        xrayImage: {
          include: {
            patient: {
              select: {
                patientId: true,
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    });

    return res.json({
      items: items.map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        overall_pass: item.overallPass,
        confidence: item.confidence,
        symmetry_score: item.symmetryScore,
        coccyx_distance_cm: item.coccyxDistanceCm,
        lesser_trochanter_mm: item.lesserTrochanterMm,
        image: {
          id: item.xrayImage.id,
          originalName: item.xrayImage.originalName,
          patient: item.xrayImage.patient,
        },
      })),
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/history/all", authMiddleware, requireRole(Role.ADMIN, Role.RADIOLOGIST), async (_req, res, next) => {
  try {
    const items = await prisma.aIResult.findMany({
      where: {
        deletedAt: null,
        xrayImage: {
          deletedAt: null,
        },
      },
      include: {
        xrayImage: {
          include: {
            patient: {
              select: {
                patientId: true,
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    });

    return res.json({
      items: items.map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        overall_pass: item.overallPass,
        confidence: item.confidence,
        symmetry_score: item.symmetryScore,
        coccyx_distance_cm: item.coccyxDistanceCm,
        lesser_trochanter_mm: item.lesserTrochanterMm,
        image: {
          id: item.xrayImage.id,
          originalName: item.xrayImage.originalName,
          patient: item.xrayImage.patient,
        },
      })),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
