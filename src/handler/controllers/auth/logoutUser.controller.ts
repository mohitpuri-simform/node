import { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";
import { findActiveRefreshTokensForLogout } from "@/handler/services/auth/findActiveRefreshTokensForLogout.service.js";
import { revokeRefreshTokenById } from "@/handler/services/auth/revokeRefreshTokenById.service.js";

type RefreshPayload = {
  id: number;
};

export async function logoutUser(req: Request, res: Response) {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  if (refreshToken) {
    const payload = jwt.decode(refreshToken) as RefreshPayload | null;

    if (payload?.id) {
      const tokens = await findActiveRefreshTokensForLogout(payload.id);

      for (const token of tokens) {
        if (await argon2.verify(token.token_hash, refreshToken)) {
          await revokeRefreshTokenById(token.id);
          break;
        }
      }
    }
  }

  res.clearCookie(REFRESH_TOKEN_COOKIE, refreshTokenCookieOptions);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.LogoutSuccessful);
}
