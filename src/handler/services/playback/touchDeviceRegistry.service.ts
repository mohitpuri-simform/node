import redis from "@/config/redis-client.js";
import {
  DEVICE_REGISTRY_TTL_SECONDS,
  playbackDevicesKey,
  socketDeviceIndexKey,
} from "@/handler/services/playback/registerDevice.service.js";

export async function touchDeviceRegistry(
  userId: number,
  socketId: string,
): Promise<void> {
  await redis
    .multi()
    .expire(playbackDevicesKey(userId), DEVICE_REGISTRY_TTL_SECONDS)
    .expire(socketDeviceIndexKey(socketId), DEVICE_REGISTRY_TTL_SECONDS)
    .exec();
}
