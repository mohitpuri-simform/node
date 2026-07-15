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
