import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { updateProfileSchema } from "@/types/auth/updateProfileSchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import z from "zod";
import { checkUsernameTaken } from "@/handler/services/auth/checkUsernameTaken.service.js";
import { updateUserProfile } from "@/handler/services/auth/updateUserProfile.service.js";

export async function updateProfile(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedBody = updateProfileSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(
      ErrorMessage.Common.ValidationFailed,
      StatusCode.BadRequest,
      z.flattenError(parsedBody.error),
    );
  }
  const { firstName, lastname, username, bio, pronoun } = parsedBody.data;

  if (Object.keys(parsedBody.data).length === 0) {
    throw new AppError(ErrorMessage.Auth.NoFieldsToUpdate, StatusCode.BadRequest);
  }

  if (username !== undefined) {
    const existingUser = await checkUsernameTaken(username, userId);
    if (existingUser) {
      throw new AppError(ErrorMessage.Auth.UsernameTaken, StatusCode.Conflict);
    }
  }

  const user = await updateUserProfile(userId, {
    ...(firstName !== undefined && { first_name: firstName }),
    ...(lastname !== undefined && { last_name: lastname }),
    ...(username !== undefined && { username }),
    ...(bio !== undefined && { bio }),
    ...(pronoun !== undefined && { pronoun }),
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Auth.ProfileUpdated, user);
}
