import { setPlaybackState } from "@/handler/services/playback/setPlaybackState.service.js";
import { broadcastState } from "@/handler/sockets/playback/broadcastPlayback.socket.js";
import { pauseSchema } from "@/types/playback/playbackSchema.js";
import { ackError, ackSuccess } from "@/utils/socketResponse.js";
import type {
  AckResponse,
  AppServer,
  AppSocket,
} from "@/types/playback/socket.types.js";

export async function handlePause(
  io: AppServer,
  socket: AppSocket,
  payload: { positionMs?: number },
  ack: (res: AckResponse) => void,
): Promise<void> {
  try {
    const { positionMs } = pauseSchema.parse(payload ?? {});
    const userId = socket.data.user.id;

    await setPlaybackState(userId, {
      isPlaying: false,
      ...(positionMs !== undefined ? { positionMs } : {}),
    });

    await broadcastState(io, userId);
    ack(ackSuccess("Playback paused"));
  } catch (err) {
    ack(ackError(err));
  }
}
