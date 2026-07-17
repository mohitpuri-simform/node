import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import argon2 from "argon2";

const router = Router();

/**
 * @swagger
 * /list-sessions:
 *   get:
 *     summary: List active sessions (devices) for the current user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sessions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       device_name:
 *                         type: string
 *                         nullable: true
 *                       ip_address:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       expires_at:
 *                         type: string
 *                         format: date-time
 *                       isCurrentSession:
 *                         type: boolean
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/list-sessions", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const refreshTokenCookie = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  const sessions = await prisma.refresh_tokens.findMany({
    where: { user_id: userId, revoked_at: null },
    select: {
      id: true,
      token_hash: true,
      device_name: true,
      ip_address: true,
      created_at: true,
      expires_at: true,
    },
    orderBy: { created_at: "desc" },
  });

  let currentSessionId: number | null = null;
  if (refreshTokenCookie) {
    for (const session of sessions) {
      if (await argon2.verify(session.token_hash, refreshTokenCookie)) {
        currentSessionId = session.id;
        break;
      }
    }
  }

  const data = sessions.map(({ token_hash: _token_hash, ...session }) => ({
    ...session,
    isCurrentSession: session.id === currentSessionId,
  }));

  sendSuccess(res, StatusCode.Ok, SuccessMessage.SessionsRetrieved, data);
});

export default router;
