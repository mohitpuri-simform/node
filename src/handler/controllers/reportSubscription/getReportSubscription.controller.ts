import { type Request, type Response } from "express";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { getReportSubscription as getReportSubscriptionService } from "@/handler/services/reportSubscription/getReportSubscription.service.js";

export async function getReportSubscription(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const subscription = await getReportSubscriptionService(userId);

  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.ReportSubscription.SubscriptionRetrieved,
    subscription,
  );
}
