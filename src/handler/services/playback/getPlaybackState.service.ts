import redis from "@/config/redis-client.js";
import type { PlaybackStateRecord } from "@/types/playback/playback.types.js";

export function playbackStateKey(userId: number) {
  return `user:playback-state:${userId}`;
}

export async function getPlaybackState(
  userId: number,
): Promise<PlaybackStateRecord> {
  const raw = await redis.hGetAll(playbackStateKey(userId));

  if (Object.keys(raw).length === 0) {
    return {
      isPlaying: false,
      positionMs: 0,
      updatedAt: Date.now(),
      activeDeviceId: null,
    };
  }

  return {
    isPlaying: raw.isPlaying === "true",
    positionMs: Number(raw.positionMs),
    updatedAt: Number(raw.updatedAt),
    activeDeviceId: raw.activeDeviceId ? raw.activeDeviceId : null,
  };
}
