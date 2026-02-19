import { z } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

const aiResultSchema = z.object({
  symmetry_score: z.number(),
  symmetry_pass: z.boolean(),
  coccyx_distance_cm: z.number(),
  coccyx_pass: z.boolean(),
  lesser_trochanter_mm: z.number(),
  trochanter_pass: z.boolean(),
  overall_pass: z.boolean(),
  confidence: z.number(),
  landmarks: z.array(z.object({ x: z.number(), y: z.number(), label: z.string() })),
  measurement_lines: z.array(
    z.object({ x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number(), label: z.string() }),
  ),
  highlight_regions: z.array(
    z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number(), severity: z.string() }),
  ),
  processing_time_ms: z.number().optional(),
});

export type AIResultPayload = z.infer<typeof aiResultSchema>;

export const analyzeImageWithAI = async (
  fileBuffer: Buffer,
  filename: string,
  mimeType: string,
): Promise<AIResultPayload> => {
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
  formData.append("file", blob, filename);

  const response = await fetch(`${env.AI_SERVICE_URL}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new ApiError(502, `AI service failed with status ${response.status}`);
  }

  const json = await response.json();
  const parsed = aiResultSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(502, "AI service returned invalid response schema");
  }

  return parsed.data;
};
