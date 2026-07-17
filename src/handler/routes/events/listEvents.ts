import { prisma } from "@/config/prisma.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { listEventsQuerySchema } from "@/types/events/eventSchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import {
  getIsoWeekRange,
  getMonthRange,
  getYearRange,
} from "@/utils/dateRange.js";
import { Router, type Request, type Response } from "express";
import z from "zod";

const router = Router();

/**
 * @swagger
 * /list-events:
 *   get:
 *     summary: List the current user's events
 *     description: Returns every matching event, unpaginated. With no filters, returns all of the user's events. year/month/week narrow the results to that period; month and week are mutually exclusive and default to the current year when year is omitted.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *       - in: query
 *         name: week
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 53
 *         description: ISO-8601 week number
 *       - in: query
 *         name: event_type
 *         schema:
 *           type: string
 *           enum: [MEETING, PERSONAL, HOLIDAY, SOCIAL, BIRTHDAY, REMINDER]
 *     responses:
 *       200:
 *         description: Events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/list-events", async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedQuery = listEventsQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    throw new AppError(
      ErrorMessage.ValidationFailed,
      StatusCode.BadRequest,
      z.flattenError(parsedQuery.error),
    );
  }

  const { year, month, week, event_type } = parsedQuery.data;

  let dateRange: { start: Date; end: Date } | undefined;
  if (year !== undefined || month !== undefined || week !== undefined) {
    const effectiveYear = year ?? new Date().getFullYear();
    if (month !== undefined) {
      dateRange = getMonthRange(effectiveYear, month);
    } else if (week !== undefined) {
      dateRange = getIsoWeekRange(effectiveYear, week);
    } else {
      dateRange = getYearRange(effectiveYear);
    }
  }

  const events = await prisma.events.findMany({
    where: {
      user_id: userId,
      ...(event_type !== undefined && { event_type }),
      ...(dateRange !== undefined && {
        start_time: { gte: dateRange.start, lt: dateRange.end },
      }),
    },
    orderBy: { start_time: "asc" },
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.EventsRetrieved, events);
});

export default router;
