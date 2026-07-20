import { type Request, type Response } from "express";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";

export function checkHealth(_req: Request, res: Response) {
  sendSuccess(res, StatusCode.Ok, SuccessMessage.Health.ServerRunning);
}
