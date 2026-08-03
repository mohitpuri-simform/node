import { AppError } from "@/errors/AppError.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { listDevices } from "@/handler/services/playback/listDevices.service.js";
import { setPlaybackState } from "@/handler/services/playback/setPlaybackState.service.js";
import {
  broadcastDeviceList,
  broadcastState,
} from "@/handler/sockets/playback/broadcastPlayback.socket.js";
import { transferSchema } from "@/types/playback/playbackSchema.js";
import { ackError, ackSuccess } from "@/utils/socketResponse.js";
import type {
  AckResponse,
  AppServer,
  AppSocket,
} from "@/types/playback/socket.types.js";

export async function handleTransfer(
  io: AppServer,
  socket: AppSocket,
  payload: { targetDeviceId?: string },
  ack: (res: AckResponse) => void,
): Promise<void> {
  try {
    const { targetDeviceId } = transferSchema.parse(payload ?? {});
    const userId = socket.data.user.id;
    const nextActiveDeviceId = targetDeviceId ?? socket.data.deviceId;

    if (nextActiveDeviceId !== socket.data.deviceId) {
      const devices = await listDevices(userId);
      const targetExists = devices.some(
        (device) => device.deviceId === nextActiveDeviceId,
      );
      if (!targetExists) {
        throw new AppError(
          ErrorMessage.Playback.DeviceNotFound,
          StatusCode.NotFound,
        );
      }
    }

    await setPlaybackState(userId, { activeDeviceId: nextActiveDeviceId });
    await broadcastState(io, userId);
    await broadcastDeviceList(io, userId);
    ack(ackSuccess("Playback transferred"));
  } catch (err) {
    ack(ackError(err));
  }
}
