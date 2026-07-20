import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { eventSchema } from "@/types/events/eventSchema.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import z from "zod";
import { findEventOwner } from "@/handler/services/events/findEventOwner.service.js";
import { updateEvent as updateEventService } from "@/handler/services/events/updateEvent.service.js";

export async function editEvent(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) {
    throw new AppError(ErrorMessage.Events.InvalidEventId, StatusCode.BadRequest);
  }

  const parsedBody = eventSchema.partial().safeParse(req.body);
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

  if (Object.keys(parsedBody.data).length === 0) {
    throw new AppError(ErrorMessage.Events.NoFieldsToUpdate, StatusCode.BadRequest);
  }

  const existingEvent = await findEventOwner(eventId);

  if (!existingEvent || existingEvent.user_id !== userId) {
    throw new AppError(ErrorMessage.Events.EventNotFound, StatusCode.NotFound);
  }

  const event = await updateEventService(eventId, {
    ...(title !== undefined && { title }),
    ...(start_time !== undefined && { start_time }),
    ...(end_time !== undefined && { end_time }),
    ...(event_type !== undefined && { event_type }),
    ...(all_day !== undefined && { all_day: all_day === "yes" }),
    ...(location !== undefined && { location: location ?? null }),
    ...(description !== undefined && { description: description ?? null }),
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Events.EventUpdated, event);
}
