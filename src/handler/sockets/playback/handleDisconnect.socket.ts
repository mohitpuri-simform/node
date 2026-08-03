import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { removeDeviceBySocketId } from "@/handler/services/playback/removeDeviceBySocketId.service.js";
import { setPlaybackState } from "@/handler/services/playback/setPlaybackState.service.js";
import {
  broadcastDeviceList,
  broadcastState,
} from "@/handler/sockets/playback/broadcastPlayback.socket.js";
import type { AppServer, AppSocket } from "@/types/playback/socket.types.js";

export async function handleDisconnect(
  io: AppServer,
  socket: AppSocket,
): Promise<void> {
  const removed = await removeDeviceBySocketId(socket.id);
  if (!removed) return;

  const { userId, deviceId } = removed;
  const state = await getPlaybackState(userId);

  if (state.activeDeviceId === deviceId) {
    await setPlaybackState(userId, { isPlaying: false, activeDeviceId: null });
    await broadcastState(io, userId);
  }

  await broadcastDeviceList(io, userId);
}
