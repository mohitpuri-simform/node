import redis from "@/config/redis-client.js";
import {
  playbackDevicesKey,
  socketDeviceIndexKey,
} from "@/handler/services/playback/registerDevice.service.js";

export async function removeDeviceBySocketId(
  socketId: string,
): Promise<{ userId: number; deviceId: string } | null> {
  const indexKey = socketDeviceIndexKey(socketId);
  const raw = await redis.get(indexKey);
  if (!raw) return null;

  const { userId, deviceId } = JSON.parse(raw) as {
    userId: number;
    deviceId: string;
  };

  await redis
    .multi()
    .hDel(playbackDevicesKey(userId), deviceId)
    .del(indexKey)
    .exec();

  return { userId, deviceId };
}
