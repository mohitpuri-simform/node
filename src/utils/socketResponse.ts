import { AppError } from "@/errors/AppError.js";
import { env } from "@/config/env.js";
import type { AckResponse } from "@/types/playback/socket.types.js";

export function ackSuccess(message: string): AckResponse {
  return { success: true, message };
}

export function ackError(err: unknown): AckResponse {
  if (err instanceof AppError) {
    return { success: false, message: err.message, error: err.details };
  }

  console.error(err);

  return {
    success: false,
    message:
      err instanceof Error ? err.message : "Something went wrong on the server",
    error:
      env.NODE_ENV === "development" && err instanceof Error
        ? err.stack
        : undefined,
  };
}
