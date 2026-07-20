import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";
import { revokeAllUserSessions } from "@/handler/services/auth/revokeAllUserSessions.service.js";

// Account-compromise flow: invalidates every access token already issued
// (via the token_version bump) and revokes every refresh token, including
// the one belonging to this very request.
export async function revokeAllSessions(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  await revokeAllUserSessions(userId);

  res.clearCookie(REFRESH_TOKEN_COOKIE, refreshTokenCookieOptions);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.AllSessionsRevoked);
}
