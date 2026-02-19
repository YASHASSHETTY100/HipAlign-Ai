export type UserRole = "TECHNICIAN" | "RADIOLOGIST" | "ADMIN";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface Landmark {
  x: number;
  y: number;
  label: string;
}

export interface MeasurementLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
}

export interface HighlightRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  severity: "low" | "medium" | "high";
}

export interface AnalysisResult {
  symmetry_score: number;
  symmetry_pass: boolean;
  coccyx_distance_cm: number;
  coccyx_pass: boolean;
  lesser_trochanter_mm: number;
  trochanter_pass: boolean;
  overall_pass: boolean;
  confidence: number;
  landmarks: Landmark[];
  measurement_lines: MeasurementLine[];
  highlight_regions: HighlightRegion[];
}

export interface AnalysisResponse {
  image: {
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  };
  result: AnalysisResult;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  overall_pass: boolean;
  confidence: number;
  symmetry_score: number;
  coccyx_distance_cm: number;
  lesser_trochanter_mm: number;
  image: {
    id: string;
    originalName: string;
    patient?: {
      patientId: string;
      fullName: string;
    };
  };
}
