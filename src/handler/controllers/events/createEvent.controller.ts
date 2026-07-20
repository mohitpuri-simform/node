import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { eventSchema } from "@/types/events/eventSchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import z from "zod";
import { createEvent as createEventService } from "@/handler/services/events/createEvent.service.js";

export async function createEvent(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedBody = eventSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(
      ErrorMessage.Common.ValidationFailed,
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

  const event = await createEventService({
    user_id: userId,
    end_time,
    event_type,
    start_time,
    title,
    all_day: isEventFullDay,
    location: location ?? null,
    description: description ?? null,
  });

  sendSuccess(res, StatusCode.Created, SuccessMessage.Events.EventCreated, event);
}
