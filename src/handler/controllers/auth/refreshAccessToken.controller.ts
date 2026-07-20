import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { env } from "@/config/env.js";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";
import { findActiveRefreshTokensForRefresh } from "@/handler/services/auth/findActiveRefreshTokensForRefresh.service.js";
import { revokeRefreshTokenById } from "@/handler/services/auth/revokeRefreshTokenById.service.js";
import { findUserForRefresh } from "@/handler/services/auth/findUserForRefresh.service.js";

type RefreshPayload = {
  id: number;
};

export async function refreshAccessToken(req: Request, res: Response) {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;
  if (!refreshToken) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  let payload: RefreshPayload;
  try {
    payload = jwt.verify(
      refreshToken,
      env.REFRESH_TOKEN_SECRET,
    ) as RefreshPayload;
  } catch {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const tokens = await findActiveRefreshTokensForRefresh(payload.id);

  let matchedToken: (typeof tokens)[number] | undefined;
  for (const token of tokens) {
    if (await argon2.verify(token.token_hash, refreshToken)) {
      matchedToken = token;
      break;
    }
  }

  if (!matchedToken) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  if (matchedToken.expires_at.getTime() < Date.now()) {
    await revokeRefreshTokenById(matchedToken.id);
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const user = await findUserForRefresh(payload.id);

  if (!user) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const accessToken = jwt.sign(
    { id: payload.id, email: user.email, tokenVersion: user.token_version },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.AccessTokenRefreshed, {
    accessToken,
  });
}
