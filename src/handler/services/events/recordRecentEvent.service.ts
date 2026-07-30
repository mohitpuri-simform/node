import redis from "@/config/redis-client.js";
import type { events } from "@/generated/prisma/client.js";

const MAX_RECENT_EVENTS = 5;
const RECENT_EVENTS_TTL_SECONDS = 60 * 60 * 24 * 7;

export function recentEventsKey(userId: number) {
  return `user:recent-events:${userId}`;
}

export function recentEventDataKey(userId: number) {
  return `user:recent-events-data:${userId}`;
}

export async function recordRecentEvent(userId: number, event: events) {
  const indexKey = recentEventsKey(userId);
  const dataKey = recentEventDataKey(userId);

  await redis
    .multi()
    .zAdd(indexKey, { score: Date.now(), value: String(event.id) })
    .hSet(dataKey, String(event.id), JSON.stringify(event))
    .zRemRangeByRank(indexKey, 0, -(MAX_RECENT_EVENTS + 1))
    .expire(indexKey, RECENT_EVENTS_TTL_SECONDS)
    .expire(dataKey, RECENT_EVENTS_TTL_SECONDS)
    .exec();
}
