import type { PlaybackStateRecord } from "@/types/playback/playback.types.js";

export function computeLivePosition(
  state: PlaybackStateRecord,
  now: number = Date.now(),
): number {
  return state.isPlaying
    ? state.positionMs + (now - state.updatedAt)
    : state.positionMs;
}
