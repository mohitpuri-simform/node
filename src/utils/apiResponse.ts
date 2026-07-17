import type { Response } from "express";
import type { ApiResponse } from "@/types/apiResponse.types.js";

export function sendSuccess<T>(
  res: Response,
  status: number,
  message: string,
  data?: T,
  meta?: ApiResponse["meta"],
): void {
  const body: ApiResponse<T> = {
    success: true,
    status,
    message,
    ...(data !== undefined ? { data } : {}),
    ...(meta !== undefined ? { meta } : {}),
  };
  res.status(status).json(body);
}

export function sendError(
  res: Response,
  status: number,
  message: string,
  error?: unknown,
): void {
  const body: ApiResponse = {
    success: false,
    status,
    message,
    ...(error !== undefined ? { error } : {}),
  };
  res.status(status).json(body);
}
