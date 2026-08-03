import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { setPlaybackState } from "@/handler/services/playback/setPlaybackState.service.js";
import { broadcastState } from "@/handler/sockets/playback/broadcastPlayback.socket.js";
import { playSchema } from "@/types/playback/playbackSchema.js";
import { ackError, ackSuccess } from "@/utils/socketResponse.js";
import type {
  AckResponse,
  AppServer,
  AppSocket,
} from "@/types/playback/socket.types.js";

export async function handlePlay(
  io: AppServer,
  socket: AppSocket,
  payload: { positionMs?: number },
  ack: (res: AckResponse) => void,
): Promise<void> {
  try {
    const { positionMs } = playSchema.parse(payload ?? {});
    const userId = socket.data.user.id;

    const current = await getPlaybackState(userId);
    await setPlaybackState(userId, {
      isPlaying: true,
      activeDeviceId: current.activeDeviceId ?? socket.data.deviceId,
      ...(positionMs !== undefined ? { positionMs } : {}),
    });

    await broadcastState(io, userId);
    ack(ackSuccess("Playback started"));
  } catch (err) {
    ack(ackError(err));
  }
}
