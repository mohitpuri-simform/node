import { prisma } from "@/config/prisma.js";
import redis from "@/config/redis-client.js";

const PROFILE_CACHE_TTL_SECONDS = 5 * 60;

export function profileCacheKey(id: number) {
  return `user:profile:${id}`;
}

export async function findUserProfile(id: number) {
  const cacheKey = profileCacheKey(id);
  const cached = await redis.get(cacheKey);
  if (cached) {
    const parsed = JSON.parse(cached);
    return { ...parsed, created_at: new Date(parsed.created_at) };
  }

  const user = await prisma.users.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      username: true,
      first_name: true,
      last_name: true,
      bio: true,
      pronoun: true,
      created_at: true,
      isEmailVerified: true,
    },
  });

  if (user) {
    await redis.set(cacheKey, JSON.stringify(user), {
      EX: PROFILE_CACHE_TTL_SECONDS,
    });
  }

  return user;
}
