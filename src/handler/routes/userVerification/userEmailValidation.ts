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

/**
 * @swagger
 * /verify-otp:
 *   post:
 *     summary: Verify the email OTP sent to the logged-in user
 *     tags: [UserVerification]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [otp]
 *             properties:
 *               otp:
 *                 type: integer
 *                 description: 6-digit verification code
 *     responses:
 *       200:
 *         description: Email verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: OTP not found
 *       409:
 *         description: OTP doesn't match
 */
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
