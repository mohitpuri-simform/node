import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";

const router = Router();

/**
 * @swagger
 * /revoke-session/{id}:
 *   post:
 *     summary: Log out one specific device/session
 *     description: Revokes a single refresh token belonging to the current user, identified by session id (as returned by GET /list-sessions). Does not affect the user's other sessions or access tokens.
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Session (refresh token) id
 *     responses:
 *       200:
 *         description: Session revoked successfully
 *       400:
 *         description: Invalid session id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Session not found, already revoked, or belongs to another user
 */
router.post("/revoke-session/:id", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const sessionId = Number(req.params.id);
  if (!Number.isInteger(sessionId)) {
    throw new AppError(ErrorMessage.InvalidSessionId, StatusCode.BadRequest);
  }

  const session = await prisma.refresh_tokens.findUnique({
    where: { id: sessionId },
    select: { id: true, user_id: true, revoked_at: true },
  });

  if (!session || session.user_id !== userId || session.revoked_at) {
    throw new AppError(ErrorMessage.SessionNotFound, StatusCode.NotFound);
  }

  await prisma.refresh_tokens.update({
    where: { id: sessionId },
    data: { revoked_at: new Date() },
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.SessionRevoked);
});

export default router;
