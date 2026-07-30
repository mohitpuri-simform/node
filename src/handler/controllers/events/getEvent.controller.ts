import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { findEventById } from "@/handler/services/events/findEventById.service.js";
import { recordRecentEvent } from "@/handler/services/events/recordRecentEvent.service.js";

export async function getEvent(req: Request, res: Response) {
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

  const event = await findEventById(eventId);

  if (!event || event.user_id !== userId) {
    throw new AppError(ErrorMessage.Events.EventNotFound, StatusCode.NotFound);
  }

  await recordRecentEvent(userId, event);

  sendSuccess(res, StatusCode.Ok, SuccessMessage.Events.EventRetrieved, event);
}
