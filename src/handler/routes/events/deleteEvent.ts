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
 * /delete-event/{id}:
 *   delete:
 *     summary: Delete an event
 *     description: Only the event's owner can delete it.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *       400:
 *         description: Invalid event id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Event not found, or belongs to another user
 */
router.delete("/delete-event/:id", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) {
    throw new AppError(ErrorMessage.InvalidEventId, StatusCode.BadRequest);
  }

  const existingEvent = await prisma.events.findUnique({
    where: { id: eventId },
    select: { user_id: true },
  });

  if (!existingEvent || existingEvent.user_id !== userId) {
    throw new AppError(ErrorMessage.EventNotFound, StatusCode.NotFound);
  }

  await prisma.events.delete({ where: { id: eventId } });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.EventDeleted);
});

export default router;
