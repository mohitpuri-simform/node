import { env } from "@/config/env.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError } from "@/utils/apiResponse.js";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

type AccessTokenPayload = {
  id: number;
  email: string;
};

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

  const payload = jwt.verify(
    token,
    env.ACCESS_TOKEN_SECRET,
  ) as AccessTokenPayload;

  req.user = { id: payload.id, email: payload.email };

  next();
}
