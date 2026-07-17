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
 * /get-event/{id}:
 *   get:
 *     summary: Get a single event by id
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
 *         description: Event retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Invalid event id
 *       401:
 *         description: Unauthorized access denied
 *       404:
 *         description: Event not found, or belongs to another user
 */
router.get("/get-event/:id", async (req: Request, res: Response) => {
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

  const event = await prisma.events.findUnique({ where: { id: eventId } });

  if (!event || event.user_id !== userId) {
    throw new AppError(ErrorMessage.EventNotFound, StatusCode.NotFound);
  }

  sendSuccess(res, StatusCode.Ok, SuccessMessage.EventRetrieved, event);
});

export default router;
