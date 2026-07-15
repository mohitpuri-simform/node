import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import { prisma } from "@/config/prisma.js";
import argon2 from "argon2";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";

const router = Router();

type Payload = {
  id: number;
};

router.post("/refresh-token", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;
  if (!refreshToken) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  let payload: Payload;
  try {
    payload = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as Payload;
  } catch {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const tokens = await prisma.refresh_tokens.findMany({
    where: { user_id: payload.id },
    select: { id: true, token_hash: true, expires_at: true },
  });

  let matchedToken: (typeof tokens)[number] | undefined;
  for (const token of tokens) {
    if (await argon2.verify(token.token_hash, refreshToken)) {
      matchedToken = token;
      break;
    }
  }

  if (!matchedToken) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  if (matchedToken.expires_at.getTime() < Date.now()) {
    await prisma.refresh_tokens.delete({ where: { id: matchedToken.id } });
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const accessToken = jwt.sign({ id: payload.id }, env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.AccessTokenRefreshed, {
    accessToken,
  });
});

export default router;
