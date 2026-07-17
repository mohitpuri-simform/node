import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { eventSchema } from "@/types/events/eventSchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import z from "zod";

const router = Router();

/**
 * @swagger
 * /create-event:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, start_time, end_time, event_type]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               start_time:
 *                 type: string
 *                 format: date-time
 *               end_time:
 *                 type: string
 *                 format: date-time
 *               all_day:
 *                 type: string
 *                 enum: [yes, no]
 *               location:
 *                 type: string
 *               event_type:
 *                 type: string
 *                 enum: [MEETING, PERSONAL, HOLIDAY, SOCIAL, BIRTHDAY, REMINDER]
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.post("/create-event", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedBody = eventSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(
      "Validation Failed",
      StatusCode.BadRequest,
      z.flattenError(parsedBody.error),
    );
  }
  const {
    end_time,
    event_type,
    start_time,
    title,
    all_day,
    description,
    location,
  } = parsedBody.data;
  const isEventFullDay = all_day === "yes" ? true : false;

  const event = await prisma.events.create({
    data: {
      user_id: userId,
      end_time,
      event_type,
      start_time,
      title,
      all_day: isEventFullDay,
      location: location ?? null,
      description: description ?? null,
    },
  });

  sendSuccess(res, StatusCode.Created, SuccessMessage.EventCreated, event);
});

export default router;
