import multer from "multer";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.js";

export const errorHandler = (err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const normalizedError = err instanceof multer.MulterError
    ? new ApiError(400, err.code === "LIMIT_FILE_SIZE" ? "File too large" : "File upload error")
    : err;

  const isApiError = normalizedError instanceof ApiError;
  const statusCode = isApiError ? normalizedError.statusCode : 500;
  const message = isApiError ? normalizedError.message : "Internal server error";

  req.log?.error({
    err: normalizedError,
    requestId: req.id,
    path: req.path,
  }, "Request failed");

  res.status(statusCode).json({
    error: message,
    requestId: req.id,
  });
};
