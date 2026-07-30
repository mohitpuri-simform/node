import redis from "@/config/redis-client.js";
import {
  recentEventsKey,
  recentEventDataKey,
} from "@/handler/services/events/recordRecentEvent.service.js";

export async function listRecentEvents(userId: number) {
  const ids = await redis.zRange(recentEventsKey(userId), 0, -1, {
    REV: true,
  });
  if (!ids.length) return [];

  const raw = await redis.hmGet(recentEventDataKey(userId), ids);
  return raw
    .filter((entry): entry is string => entry !== null)
    .map((entry) => JSON.parse(entry));
}
