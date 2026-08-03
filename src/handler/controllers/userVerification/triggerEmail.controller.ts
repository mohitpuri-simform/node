import crypto from "crypto";
import argon2 from "argon2";
import { type Request, type Response } from "express";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { findVerificationCodeByUserId } from "@/handler/services/userVerification/findVerificationCodeByUserId.service.js";
import { createVerificationCode } from "@/handler/services/userVerification/createVerificationCode.service.js";
import { updateVerificationCode } from "@/handler/services/userVerification/updateVerificationCode.service.js";
import { emailQueue } from "@/queues/email/emailQueue.js";
import { EmailJobName } from "@/queues/constants.queue.js";
import type { SendVerificationEmailJobData } from "@/types/email/emailJob.types.js";

const TTL_MIN = 15;

export async function triggerEmail(req: Request, res: Response) {
  if (!req.user?.email) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const otp = crypto.randomInt(100000, 1000000); // 100000 - 999999
  const OTP_EXPIRE_TIME = new Date(Date.now() + TTL_MIN * 60 * 1000);
  const hashedCode = await argon2.hash(otp.toString());

  const existingVerificationCode = await findVerificationCodeByUserId(
    req.user.id,
  );

  if (existingVerificationCode) {
    await updateVerificationCode(existingVerificationCode.id, {
      hashed_verification_code: hashedCode,
      expires_at: OTP_EXPIRE_TIME,
    });
  } else {
    await createVerificationCode({
      expires_at: OTP_EXPIRE_TIME,
      hashed_verification_code: hashedCode,
      user_id: req.user.id,
    });
  }

  try {
    await emailQueue.add(EmailJobName.sendVerificationEmail, {
      to: req.user.email,
      otp,
      ttlMinutes: TTL_MIN,
    } satisfies SendVerificationEmailJobData);
  } catch (error) {
    console.log("error in queuing verification mail", error);
    throw new AppError(
      ErrorMessage.UserVerification.MailSendFailed,
      StatusCode.InternalServerError,
    );
  }

  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.UserVerification.VerificationMailSent,
  );
}
