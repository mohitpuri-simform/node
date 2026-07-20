import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { findRefreshTokenById } from "@/handler/services/auth/findRefreshTokenById.service.js";
import { revokeRefreshTokenById } from "@/handler/services/auth/revokeRefreshTokenById.service.js";

export async function revokeSession(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const sessionId = Number(req.params.id);
  if (!Number.isInteger(sessionId)) {
    throw new AppError(ErrorMessage.Auth.InvalidSessionId, StatusCode.BadRequest);
  }

  const session = await findRefreshTokenById(sessionId);

  if (!session || session.user_id !== userId || session.revoked_at) {
    throw new AppError(ErrorMessage.Auth.SessionNotFound, StatusCode.NotFound);
  }

  await revokeRefreshTokenById(sessionId);

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.SessionRevoked);
}
