import { prisma } from "@/config/prisma.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { Router, type Request, type Response } from "express";
import z from "zod";
import argon2 from "argon2";
import { sendSuccess } from "@/utils/apiResponse.js";
const otpSchema = z.object({
  otp: z
    .number()
    .int()
    .refine((data) => String(data).length === 6, {
      message: "Number must be exactly 6 digits long",
    }),
});

const router = Router();

router.post("/verify-otp", async (req: Request, res: Response) => {
  const parsedBody = otpSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(parsedBody.error.message, StatusCode.BadRequest);
  }

  const userID = req.user?.id;
  if (!userID)
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );

  const { otp } = parsedBody.data;

  const dbOTP = await prisma.email_verification_codes.findFirst({
    where: { user_id: userID },
  });

  if (!dbOTP) {
    throw new AppError(ErrorMessage.OtpNotFound, StatusCode.NotFound);
  }

  const doesOTPMatches = await argon2.verify(
    dbOTP.hashed_verification_code,
    String(otp),
  );

  if (!doesOTPMatches)
    throw new AppError(ErrorMessage.OtpMismatch, StatusCode.Conflict);

  const updatedUser = await prisma.users.update({
    where: { id: userID },
    data: {
      isEmailVerified: true,
      emailVerificationCodes: {
        delete: { id: dbOTP.id },
      },
    },
  });
  sendSuccess(res, StatusCode.Ok, SuccessMessage.EmailVerified, updatedUser);
});

export default router;
