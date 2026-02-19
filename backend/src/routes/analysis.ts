import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.js";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";
import { analyzeImageWithAI } from "../services/aiService.js";

const router = Router();

const allowedMimeTypes = ["image/jpeg", "image/png"];
const maxFileSize = env.MAX_FILE_SIZE_MB * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new ApiError(400, "Only JPG and PNG files are accepted"));
    }
    return cb(null, true);
  },
});

const patientSchema = z.object({
  patientId: z.string().trim().min(3).max(64).optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  sex: z.string().trim().max(32).optional(),
  dateOfBirth: z.string().datetime().optional(),
});

router.post("/upload-and-analyze", authMiddleware, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ApiError(400, "Image file is required");
    }

    const parsedPatient = patientSchema.safeParse(req.body ?? {});
    if (!parsedPatient.success) {
      throw new ApiError(400, "Invalid patient payload");
    }

    let patientConnect: { id: string } | undefined;
    const patientPayload = parsedPatient.data;

    if (patientPayload.patientId && patientPayload.fullName) {
      const patient = await prisma.patient.upsert({
        where: { patientId: patientPayload.patientId },
        update: {
          fullName: patientPayload.fullName,
          sex: patientPayload.sex,
          dateOfBirth: patientPayload.dateOfBirth ? new Date(patientPayload.dateOfBirth) : undefined,
        },
        create: {
          patientId: patientPayload.patientId,
          fullName: patientPayload.fullName,
          sex: patientPayload.sex,
          dateOfBirth: patientPayload.dateOfBirth ? new Date(patientPayload.dateOfBirth) : undefined,
        },
      });
      patientConnect = { id: patient.id };
    }

    const image = await prisma.xrayImage.create({
      data: {
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storagePath: null,
        uploadedById: req.user!.id,
        patientId: patientConnect?.id,
      },
    });

    const aiResponse = await analyzeImageWithAI(req.file.buffer, req.file.originalname, req.file.mimetype);

    const result = await prisma.aIResult.create({
      data: {
        xrayImageId: image.id,
        symmetryScore: aiResponse.symmetry_score,
        symmetryPass: aiResponse.symmetry_pass,
        coccyxDistanceCm: aiResponse.coccyx_distance_cm,
        coccyxPass: aiResponse.coccyx_pass,
        lesserTrochanterMm: aiResponse.lesser_trochanter_mm,
        trochanterPass: aiResponse.trochanter_pass,
        overallPass: aiResponse.overall_pass,
        confidence: aiResponse.confidence,
        landmarksJson: aiResponse.landmarks,
        measurementLinesJson: aiResponse.measurement_lines,
        highlightRegionsJson: aiResponse.highlight_regions,
        annotationJson: {
          landmarks: aiResponse.landmarks,
          measurement_lines: aiResponse.measurement_lines,
          highlight_regions: aiResponse.highlight_regions,
        },
        processingMs: Math.round(aiResponse.processing_time_ms ?? 0),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.id,
        action: "XRAY_ANALYZED",
        resource: image.id,
        metadata: {
          overall_pass: result.overallPass,
          confidence: result.confidence,
          requestId: req.id,
        },
      },
    });

    return res.status(201).json({
      image: {
        id: image.id,
        originalName: image.originalName,
        mimeType: image.mimeType,
        sizeBytes: image.sizeBytes,
        createdAt: image.createdAt,
      },
      result: {
        symmetry_score: result.symmetryScore,
        symmetry_pass: result.symmetryPass,
        coccyx_distance_cm: result.coccyxDistanceCm,
        coccyx_pass: result.coccyxPass,
        lesser_trochanter_mm: result.lesserTrochanterMm,
        trochanter_pass: result.trochanterPass,
        overall_pass: result.overallPass,
        confidence: result.confidence,
        landmarks: result.landmarksJson,
        measurement_lines: result.measurementLinesJson,
        highlight_regions: result.highlightRegionsJson,
      },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
