import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { listEventsQuerySchema } from "@/types/events/listEventsQuerySchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import {
  getIsoWeekRange,
  getMonthRange,
  getYearRange,
} from "@/utils/dateRange.js";
import { type Request, type Response } from "express";
import z from "zod";
import { listEvents as listEventsService } from "@/handler/services/events/listEvents.service.js";

export async function listEvents(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedQuery = listEventsQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    throw new AppError(
      ErrorMessage.Common.ValidationFailed,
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

  const events = await listEventsService(
    {
      user_id: userId,
      ...(event_type !== undefined && { event_type }),
      ...(dateRange !== undefined && {
        start_time: { gte: dateRange.start, lt: dateRange.end },
      }),
    },
    { start_time: "asc" },
  );

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Events.EventsRetrieved, events);
}
