import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { setPlaybackState } from "@/handler/services/playback/setPlaybackState.service.js";
import { touchDeviceRegistry } from "@/handler/services/playback/touchDeviceRegistry.service.js";
import { heartbeatSchema } from "@/types/playback/playbackSchema.js";
import type { AppSocket } from "@/types/playback/socket.types.js";

export async function handleHeartbeat(
  socket: AppSocket,
  payload: { positionMs: number },
): Promise<void> {
  const parsed = heartbeatSchema.safeParse(payload ?? {});
  if (!parsed.success) return;

  const userId = socket.data.user.id;
  await touchDeviceRegistry(userId, socket.id);

  const current = await getPlaybackState(userId);
  if (current.activeDeviceId !== socket.data.deviceId) return;

  await setPlaybackState(userId, { positionMs: parsed.data.positionMs });
}
