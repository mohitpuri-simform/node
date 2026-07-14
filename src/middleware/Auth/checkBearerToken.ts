import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError } from "@/utils/apiResponse.js";
import type { NextFunction, Request, Response } from "express";

export function checkBearerToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.UnauthorizedAccessDenied,
    );
    return;
  }
  const [bearer, token] = authHeader?.split(" ");

  if (!token || bearer !== "Bearer") {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.UnauthorizedAccessDenied,
    );
    return;
  }

  next();
}
