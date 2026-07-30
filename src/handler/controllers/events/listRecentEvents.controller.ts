import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { listRecentEvents as listRecentEventsService } from "@/handler/services/events/listRecentEvents.service.js";

export async function listRecentEvents(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const events = await listRecentEventsService(userId);

  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.Events.RecentEventsRetrieved,
    events,
  );
}
