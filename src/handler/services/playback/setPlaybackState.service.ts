import redis from "@/config/redis-client.js";
import {
  getPlaybackState,
  playbackStateKey,
} from "@/handler/services/playback/getPlaybackState.service.js";
import type { PlaybackStateRecord } from "@/types/playback/playback.types.js";

const PLAYBACK_STATE_TTL_SECONDS = 60 * 60 * 24;

export async function setPlaybackState(
  userId: number,
  patch: Partial<Omit<PlaybackStateRecord, "updatedAt">>,
): Promise<PlaybackStateRecord> {
  const current = await getPlaybackState(userId);

  const next: PlaybackStateRecord = {
    ...current,
    ...patch,
    updatedAt: Date.now(),
  };

  const key = playbackStateKey(userId);
  await redis
    .multi()
    .hSet(key, {
      isPlaying: String(next.isPlaying),
      positionMs: String(next.positionMs),
      updatedAt: String(next.updatedAt),
      activeDeviceId: next.activeDeviceId ?? "",
    })
    .expire(key, PLAYBACK_STATE_TTL_SECONDS)
    .exec();

  return next;
}
