import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import {
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE_MS,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";
import { getClientIp, getDeviceName } from "@/utils/deviceInfo.js";
import { loginSchema } from "@/types/auth/loginSchema.js";
import { findUserForLogin } from "@/handler/services/auth/findUserForLogin.service.js";
import { createRefreshToken } from "@/handler/services/auth/createRefreshToken.service.js";

export async function loginUser(req: Request, res: Response) {
  const parsedBody = loginSchema.safeParse(req.body);
  if (!parsedBody.success) {
    sendError(
      res,
      StatusCode.BadRequest,
      ErrorMessage.Common.ValidationFailed,
      z.flattenError(parsedBody.error),
    );
    return;
  }

  const { email, password } = parsedBody.data;

  const user = await findUserForLogin(email);

  if (!user) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }

  const passwordMatches = await argon2.verify(user.password_hash, password);
  if (!passwordMatches) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.Common.UnauthorizedAccessDenied,
    );
    return;
  }

  const accessToken = jwt.sign(
    { id: user.id, email: user.email, tokenVersion: user.token_version },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const refreshToken = jwt.sign({ id: user.id }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  const hasedRefreshToken = await argon2.hash(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

  await createRefreshToken({
    user_id: user.id,
    token_hash: hasedRefreshToken,
    expires_at: expiresAt,
    device_name: getDeviceName(req),
    ip_address: getClientIp(req),
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...refreshTokenCookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.LoginSuccessful, {
    accessToken,
  });
}
