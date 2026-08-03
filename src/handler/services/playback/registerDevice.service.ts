import redis from "@/config/redis-client.js";
import type { DeviceRecord } from "@/types/playback/playback.types.js";

export const DEVICE_REGISTRY_TTL_SECONDS = 60 * 60;

export function playbackDevicesKey(userId: number) {
  return `user:playback-devices:${userId}`;
}

export function socketDeviceIndexKey(socketId: string) {
  return `socket:playback-device:${socketId}`;
}

export async function registerDevice(
  userId: number,
  device: DeviceRecord,
): Promise<void> {
  const devicesKey = playbackDevicesKey(userId);
  const indexKey = socketDeviceIndexKey(device.socketId);

  await redis
    .multi()
    .hSet(devicesKey, device.deviceId, JSON.stringify(device))
    .expire(devicesKey, DEVICE_REGISTRY_TTL_SECONDS)
    .set(indexKey, JSON.stringify({ userId, deviceId: device.deviceId }), {
      expiration: { type: "EX", value: DEVICE_REGISTRY_TTL_SECONDS },
    })
    .exec();
}
