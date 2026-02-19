from __future__ import annotations

import time
from typing import Literal

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

app = FastAPI(title="HipAlign AI Service", version="1.0.0")

ALLOWED_TYPES = {"image/jpeg", "image/png"}
MAX_SIZE = 10 * 1024 * 1024


class Landmark(BaseModel):
    x: float
    y: float
    label: str


class MeasurementLine(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float
    label: str


class HighlightRegion(BaseModel):
    x: float
    y: float
    width: float
    height: float
    severity: Literal["low", "medium", "high"]


class AnalyzeResponse(BaseModel):
    symmetry_score: float = Field(..., ge=0, le=100)
    symmetry_pass: bool
    coccyx_distance_cm: float = Field(..., ge=0)
    coccyx_pass: bool
    lesser_trochanter_mm: float = Field(..., ge=0)
    trochanter_pass: bool
    overall_pass: bool
    confidence: float = Field(..., ge=0, le=1)
    landmarks: list[Landmark]
    measurement_lines: list[MeasurementLine]
    highlight_regions: list[HighlightRegion]
    processing_time_ms: float


def clamp(value: float, min_value: float, max_value: float) -> float:
    return max(min_value, min(max_value, value))


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(file: UploadFile = File(...)) -> AnalyzeResponse:
    started = time.perf_counter()

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG and PNG files are accepted")

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Image file is empty")
    if len(raw) > MAX_SIZE:
        raise HTTPException(status_code=400, detail="Image exceeds maximum size")

    image_array = np.frombuffer(raw, np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise HTTPException(status_code=400, detail="Unable to decode image")

    height, width = image.shape
    normalized = cv2.GaussianBlur(image, (5, 5), 0)

    left_roi = normalized[int(height * 0.45): int(height * 0.75), int(width * 0.15): int(width * 0.4)]
    right_roi = normalized[int(height * 0.45): int(height * 0.75), int(width * 0.6): int(width * 0.85)]

    left_signal = float(np.mean(left_roi))
    right_signal = float(np.mean(right_roi))
    symmetry_score = clamp(100 - abs(left_signal - right_signal) * 0.8, 65, 99)
    symmetry_pass = symmetry_score >= 85

    center_col = normalized[:, int(width * 0.5)]
    peak_idx = int(np.argmax(center_col))
    trough_idx = int(np.argmin(center_col[int(height * 0.55):]) + int(height * 0.55))

    px_to_cm = max(height / 25.0, 1)
    coccyx_distance_cm = clamp(abs(trough_idx - peak_idx) / px_to_cm, 0.5, 3.6)
    coccyx_pass = 1.0 <= coccyx_distance_cm <= 3.0

    trochanter_band = normalized[int(height * 0.62): int(height * 0.9), int(width * 0.2): int(width * 0.8)]
    edge = cv2.Canny(trochanter_band, 50, 120)
    edge_density = float(np.sum(edge > 0) / edge.size)
    lesser_trochanter_mm = clamp(2.0 + edge_density * 20.0, 1.5, 6.5)
    trochanter_pass = lesser_trochanter_mm < 5.0

    overall_pass = symmetry_pass and coccyx_pass and trochanter_pass
    confidence = clamp(0.72 + (symmetry_score - 80) * 0.004, 0.55, 0.98)

    landmarks = [
        Landmark(x=width * 0.28, y=height * 0.60, label="left_obturator_foramen"),
        Landmark(x=width * 0.72, y=height * 0.60, label="right_obturator_foramen"),
        Landmark(x=width * 0.50, y=float(peak_idx), label="coccyx"),
        Landmark(x=width * 0.50, y=float(trough_idx), label="pubic_symphysis"),
        Landmark(x=width * 0.34, y=height * 0.78, label="left_lesser_trochanter"),
        Landmark(x=width * 0.66, y=height * 0.78, label="right_lesser_trochanter"),
    ]

    measurement_lines = [
        MeasurementLine(
            x1=width * 0.50,
            y1=float(peak_idx),
            x2=width * 0.50,
            y2=float(trough_idx),
            label=f"Coccyx-Pubic: {coccyx_distance_cm:.2f} cm",
        ),
        MeasurementLine(
            x1=width * 0.34,
            y1=height * 0.78,
            x2=width * 0.41,
            y2=height * 0.78,
            label=f"Lesser Trochanter: {lesser_trochanter_mm:.2f} mm",
        ),
    ]

    highlight_regions: list[HighlightRegion] = []
    if not symmetry_pass:
        highlight_regions.append(
            HighlightRegion(x=width * 0.18, y=height * 0.50, width=width * 0.64, height=height * 0.28, severity="medium")
        )
    if not coccyx_pass:
        highlight_regions.append(
            HighlightRegion(x=width * 0.46, y=min(peak_idx, trough_idx), width=width * 0.08, height=abs(trough_idx - peak_idx), severity="high")
        )
    if not trochanter_pass:
        highlight_regions.append(
            HighlightRegion(x=width * 0.26, y=height * 0.72, width=width * 0.5, height=height * 0.15, severity="medium")
        )

    processing_time_ms = (time.perf_counter() - started) * 1000

    return AnalyzeResponse(
        symmetry_score=round(symmetry_score, 2),
        symmetry_pass=symmetry_pass,
        coccyx_distance_cm=round(coccyx_distance_cm, 2),
        coccyx_pass=coccyx_pass,
        lesser_trochanter_mm=round(lesser_trochanter_mm, 2),
        trochanter_pass=trochanter_pass,
        overall_pass=overall_pass,
        confidence=round(confidence, 3),
        landmarks=landmarks,
        measurement_lines=measurement_lines,
        highlight_regions=highlight_regions,
        processing_time_ms=round(processing_time_ms, 2),
    )
