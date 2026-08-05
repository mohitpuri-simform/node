import crypto from "crypto";
import argon2 from "argon2";
import { type Request, type Response } from "express";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { setVerificationCode } from "@/handler/services/userVerification/setVerificationCode.service.js";
import { enforceOtpRateLimit } from "@/handler/services/userVerification/otpRateLimit.service.js";
import { emailQueue, emailQueueEvents } from "@/queues/email/emailQueue.js";
import { EmailJobName } from "@/queues/constants.queue.js";
import type { SendVerificationEmailJobData } from "@/types/email/emailJob.types.js";

const TTL_MIN = 15;
const JOB_WAIT_TIMEOUT_MS = 30000;

export async function triggerEmail(req: Request, res: Response) {
  if (!req.user?.email) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  await enforceOtpRateLimit(req.user.id);

  const otp = crypto.randomInt(100000, 1000000); // 100000 - 999999
  const hashedCode = await argon2.hash(otp.toString());

  await setVerificationCode(req.user.id, hashedCode, TTL_MIN * 60);

  const job = await emailQueue.add(EmailJobName.sendVerificationEmail, {
    to: req.user.email,
    otp,
    ttlMinutes: TTL_MIN,
  } satisfies SendVerificationEmailJobData);

  try {
    await job.waitUntilFinished(emailQueueEvents, JOB_WAIT_TIMEOUT_MS);
  } catch (error) {
    console.error("verification mail job failed", error);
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
