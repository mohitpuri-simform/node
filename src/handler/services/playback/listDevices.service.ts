import redis from "@/config/redis-client.js";
import { playbackDevicesKey } from "@/handler/services/playback/registerDevice.service.js";
import type { DeviceRecord } from "@/types/playback/playback.types.js";

export async function listDevices(userId: number): Promise<DeviceRecord[]> {
  const raw = await redis.hGetAll(playbackDevicesKey(userId));
  return Object.values(raw).map((entry) => JSON.parse(entry) as DeviceRecord);
}
