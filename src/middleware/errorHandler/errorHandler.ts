import type { NextFunction, Response, Request } from "express";
import { AppError } from "@/errors/AppError.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError } from "@/utils/apiResponse.js";
import { env } from "@/config/env.js";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(err.stack);

  const statusCode =
    err instanceof AppError ? err.statusCode : StatusCode.InternalServerError;
  const message = err.message || "Something went wrong on the server";

  const details =
    err instanceof AppError && err.details !== undefined
      ? err.details
      : env.NODE_ENV === "development"
        ? err.stack
        : undefined;

  sendError(res, statusCode, message, details);
}
