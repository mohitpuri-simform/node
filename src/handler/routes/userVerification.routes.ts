import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { triggerEmail } from "@/handler/controllers/userVerification/triggerEmail.controller.js";
import { verifyOtp } from "@/handler/controllers/userVerification/verifyOtp.controller.js";

const router = Router();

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
 *       429:
 *         description: Too many verification emails requested, please try again later
 *       500:
 *         description: Error in sending mail
 */
router.post(
  "/trigger-email",
  checkBearerToken,
  triggerEmail,
);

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
router.post(
  "/verify-otp",
  checkBearerToken,
  verifyOtp,
);

export default router;
