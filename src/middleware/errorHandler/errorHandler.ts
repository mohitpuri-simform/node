import { AppError } from "@/errors/AppError.js";
import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // req.log is the request-scoped pino child logger from pino-http
  if (err instanceof AppError) {
    req.log.error(
      { statusCode: err.statusCode, details: err.details, err },
      err.message,
    );
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Unknown/unexpected error — always 500, log full stack
  req.log.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Internal server error" });
};
