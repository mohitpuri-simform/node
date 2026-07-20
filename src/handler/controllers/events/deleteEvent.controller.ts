import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { findEventOwner } from "@/handler/services/events/findEventOwner.service.js";
import { deleteEvent as deleteEventService } from "@/handler/services/events/deleteEvent.service.js";

export async function deleteEvent(req: Request, res: Response) {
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

  const existingEvent = await findEventOwner(eventId);

  if (!existingEvent || existingEvent.user_id !== userId) {
    throw new AppError(ErrorMessage.Events.EventNotFound, StatusCode.NotFound);
  }

  await deleteEventService(eventId);

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Events.EventDeleted);
}
