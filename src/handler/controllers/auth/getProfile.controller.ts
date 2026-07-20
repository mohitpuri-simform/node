import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { findUserProfile } from "@/handler/services/auth/findUserProfile.service.js";

export async function getProfile(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const user = await findUserProfile(userId);

  if (!user) {
    throw new AppError(ErrorMessage.Auth.UserNotFound, StatusCode.NotFound);
  }

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.ProfileRetrieved, user);
}
