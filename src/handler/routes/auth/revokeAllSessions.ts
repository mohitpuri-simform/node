import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";

const router = Router();

/**
 * @swagger
 * /revoke-all-sessions:
 *   post:
 *     summary: Revoke every session across all devices (account-compromise flow)
 *     description: Bumps the user's token version, instantly invalidating every access token already issued (even unexpired ones), and revokes every refresh token including the one used to make this request. All devices, including the caller's, must log in again.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All sessions revoked successfully
 *       401:
 *         description: Unauthorized access denied
 */
// Account-compromise flow: invalidates every access token already issued
// (via the token_version bump) and revokes every refresh token, including
// the one belonging to this very request.
router.post("/revoke-all-sessions", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  await prisma.$transaction([
    prisma.users.update({
      where: { id: userId },
      data: { token_version: { increment: 1 } },
    }),
    prisma.refresh_tokens.updateMany({
      where: { user_id: userId, revoked_at: null },
      data: { revoked_at: new Date() },
    }),
  ]);

  res.clearCookie(REFRESH_TOKEN_COOKIE, refreshTokenCookieOptions);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.AllSessionsRevoked);
});

export default router;
