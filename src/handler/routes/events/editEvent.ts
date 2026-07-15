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

router.put("/edit-event/:id", async (req: Request, res: Response) => {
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

  const parsedBody = eventSchema.partial().safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(
      ErrorMessage.ValidationFailed,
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
    throw new AppError(ErrorMessage.NoFieldsToUpdate, StatusCode.BadRequest);
  }

  const existingEvent = await prisma.events.findUnique({
    where: { id: eventId },
    select: { user_id: true },
  });

  if (!existingEvent || existingEvent.user_id !== userId) {
    throw new AppError(ErrorMessage.EventNotFound, StatusCode.NotFound);
  }

  const event = await prisma.events.update({
    where: { id: eventId },
    data: {
      ...(title !== undefined && { title }),
      ...(start_time !== undefined && { start_time }),
      ...(end_time !== undefined && { end_time }),
      ...(event_type !== undefined && { event_type }),
      ...(all_day !== undefined && { all_day: all_day === "yes" }),
      ...(location !== undefined && { location: location ?? null }),
      ...(description !== undefined && { description: description ?? null }),
    },
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.EventUpdated, event);
});

export default router;
