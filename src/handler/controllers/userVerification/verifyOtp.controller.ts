import argon2 from "argon2";
import { type Request, type Response } from "express";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { otpSchema } from "@/types/userVerification/otpSchema.js";
import { findVerificationCodeByUserId } from "@/handler/services/userVerification/findVerificationCodeByUserId.service.js";
import { verifyUserEmail } from "@/handler/services/userVerification/verifyUserEmail.service.js";

export async function verifyOtp(req: Request, res: Response) {
  const parsedBody = otpSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(parsedBody.error.message, StatusCode.BadRequest);
  }

  const userID = req.user?.id;
  if (!userID)
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );

  const { otp } = parsedBody.data;

  const dbOTP = await findVerificationCodeByUserId(userID);

  if (!dbOTP) {
    throw new AppError(
      ErrorMessage.UserVerification.OtpNotFound,
      StatusCode.NotFound,
    );
  }

  const doesOTPMatches = await argon2.verify(
    dbOTP.hashed_verification_code,
    String(otp),
  );

  if (!doesOTPMatches)
    throw new AppError(
      ErrorMessage.UserVerification.OtpMismatch,
      StatusCode.Conflict,
    );

  const updatedUser = await verifyUserEmail(userID, dbOTP.id);
  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.UserVerification.EmailVerified,
    updatedUser,
  );
}
