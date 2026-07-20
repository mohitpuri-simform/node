import { env } from "@/config/env.js";
import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError } from "@/utils/apiResponse.js";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

type AccessTokenPayload = {
  id: number;
  email: string;
  tokenVersion: number;
};

export async function checkBearerToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }
  const [bearer, token] = authHeader?.split(" ");

  if (!token || bearer !== "Bearer") {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }

  let payload: AccessTokenPayload;
  try {
    payload = jwt.verify(token, env.ACCESS_TOKEN_SECRET) as AccessTokenPayload;
  } catch {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }

  const user = await prisma.users.findUnique({
    where: { id: payload.id },
    select: { token_version: true },
  });

  if (!user || user.token_version !== payload.tokenVersion) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }

  req.user = { id: payload.id, email: payload.email };

  next();
}
