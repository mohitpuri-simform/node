import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { listDevices } from "@/handler/services/playback/listDevices.service.js";
import { toDeviceDTOs } from "@/handler/services/playback/mapPlaybackDTO.service.js";

export async function getPlaybackDevicesController(
  req: Request,
  res: Response,
) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const [devices, state] = await Promise.all([
    listDevices(userId),
    getPlaybackState(userId),
  ]);

  sendSuccess(
    res,
    StatusCode.Ok,
    SuccessMessage.Playback.DevicesRetrieved,
    toDeviceDTOs(devices, state.activeDeviceId),
  );
}
