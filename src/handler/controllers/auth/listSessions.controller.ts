import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import argon2 from "argon2";
import { findSessionsForUser } from "@/handler/services/auth/findSessionsForUser.service.js";

export async function listSessions(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const refreshTokenCookie = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  const sessions = await findSessionsForUser(userId);

  let currentSessionId: number | null = null;
  if (refreshTokenCookie) {
    for (const session of sessions) {
      if (await argon2.verify(session.token_hash, refreshTokenCookie)) {
        currentSessionId = session.id;
        break;
      }
    }
  }

  const data = sessions.map(({ token_hash: _token_hash, ...session }) => ({
    ...session,
    isCurrentSession: session.id === currentSessionId,
  }));

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.SessionsRetrieved, data);
}
