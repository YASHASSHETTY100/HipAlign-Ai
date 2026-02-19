import type { AnalysisResponse, HistoryItem, User, UserRole } from "../types";
import { apiRequest } from "./api";

export const authApi = {
  register: (payload: { email: string; password: string; role: UserRole }) =>
    apiRequest<{ user: User }>("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: User }>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest<{ user: User }>("/auth/me"),
  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),
};

export const analysisApi = {
  uploadAndAnalyze: async (payload: {
    image: File;
    patientId?: string;
    fullName?: string;
    dateOfBirth?: string;
    sex?: string;
  }) => {
    const formData = new FormData();
    formData.append("image", payload.image);
    if (payload.patientId) formData.append("patientId", payload.patientId);
    if (payload.fullName) formData.append("fullName", payload.fullName);
    if (payload.dateOfBirth) formData.append("dateOfBirth", payload.dateOfBirth);
    if (payload.sex) formData.append("sex", payload.sex);

    return apiRequest<AnalysisResponse>("/upload-and-analyze", {
      method: "POST",
      body: formData,
    });
  },
  history: () => apiRequest<{ items: HistoryItem[] }>("/history"),
};
