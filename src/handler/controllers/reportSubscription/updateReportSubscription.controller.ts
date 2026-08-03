import { type Request, type Response } from "express";
import z from "zod";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { reportSubscriptionSchema } from "@/types/reportSubscription/reportSubscriptionSchema.js";
import { updateReportSubscription as updateReportSubscriptionService } from "@/handler/services/reportSubscription/updateReportSubscription.service.js";
import {
  upsertReportSchedule,
  removeReportSchedule,
} from "@/queues/report/reportScheduler.js";

export async function updateReportSubscription(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const parsedBody = reportSubscriptionSchema.safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(
      ErrorMessage.Common.ValidationFailed,
      StatusCode.BadRequest,
      z.flattenError(parsedBody.error),
    );
  }

  const { enabled, time, timezone } = parsedBody.data;

  const updated = await updateReportSubscriptionService(userId, {
    dailyReportEnabled: enabled,
    dailyReportTime: enabled ? (time as string) : null,
    dailyReportTimezone: enabled ? (timezone as string) : null,
  });

  if (enabled) {
    await upsertReportSchedule(userId, time as string, timezone as string);
  } else {
    await removeReportSchedule(userId);
  }

  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.ReportSubscription.SubscriptionUpdated,
    updated,
  );
}
