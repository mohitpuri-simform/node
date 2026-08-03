import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { listDevices } from "@/handler/services/playback/listDevices.service.js";
import {
  toDeviceDTOs,
  toStateDTO,
} from "@/handler/services/playback/mapPlaybackDTO.service.js";
import { userRoom } from "@/types/playback/playback.types.js";
import type { AppServer } from "@/types/playback/socket.types.js";

export async function broadcastState(
  io: AppServer,
  userId: number,
): Promise<void> {
  const state = await getPlaybackState(userId);
  io.to(userRoom(userId)).emit("playback:state-changed", toStateDTO(state));
}

export async function broadcastDeviceList(
  io: AppServer,
  userId: number,
): Promise<void> {
  const [devices, state] = await Promise.all([
    listDevices(userId),
    getPlaybackState(userId),
  ]);
  io.to(userRoom(userId)).emit(
    "device:list-changed",
    toDeviceDTOs(devices, state.activeDeviceId),
  );
}
