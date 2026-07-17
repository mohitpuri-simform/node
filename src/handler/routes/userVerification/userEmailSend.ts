import { transporter } from "@/config/nodemailer.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { render } from "@/emails/renderEmail.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import crypto from "crypto";
import { prisma } from "@/config/prisma.js";
import argon2 from "argon2";

const router = Router();
const TTL_MIN = 15;

/**
 * @swagger
 * /trigger-email:
 *   post:
 *     summary: Send (or resend) an email verification OTP to the logged-in user
 *     tags: [UserVerification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Verification mail sent successfully
 *       401:
 *         description: Unauthorized access denied
 *       500:
 *         description: Error in sending mail
 */
router.post("/trigger-email", async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const otp = crypto.randomInt(100000, 1000000); // 100000 - 999999
  const OTP_EXPIRE_TIME = new Date(Date.now() + TTL_MIN * 60 * 1000);
  const hashedCode = await argon2.hash(otp.toString());

  const existingVerificationCode =
    await prisma.email_verification_codes.findFirst({
      where: { user_id: req.user.id },
    });

  if (existingVerificationCode) {
    await prisma.email_verification_codes.update({
      where: { id: existingVerificationCode.id },
      data: {
        hashed_verification_code: hashedCode,
        expires_at: OTP_EXPIRE_TIME,
        attempts: { increment: 1 },
      },
    });
  } else {
    await prisma.email_verification_codes.create({
      data: {
        expires_at: OTP_EXPIRE_TIME,
        hashed_verification_code: hashedCode,
        user_id: req.user.id,
      },
    });
  }

  const html = await render("emailVerification", {
    OTP_CODE: otp,
    TTL: TTL_MIN,
  });
  try {
    const info = await transporter.sendMail({
      from: "mohit@gmail.com",
      to: req.user.email,
      subject: "tester mail",
      text: "hello",
      html,
    });
    if (info.accepted) {
      sendSuccess(res, StatusCode.Ok, SuccessMessage.VerificationMailSent);
    }
  } catch (error) {
    console.log("error in sending mail", error);
    throw new AppError(
      ErrorMessage.MailSendFailed,
      StatusCode.InternalServerError,
    );
  }
});

export default router;
