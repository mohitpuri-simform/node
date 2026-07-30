import { prisma } from "@/config/prisma.js";
import redis from "@/config/redis-client.js";
import { profileCacheKey } from "@/handler/services/auth/findUserProfile.service.js";
import type { Prisma } from "@/generated/prisma/client.js";

export async function updateUserProfile(
  id: number,
  data: Prisma.usersUpdateInput,
) {
  const user = await prisma.users.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      username: true,
      first_name: true,
      last_name: true,
      bio: true,
      pronoun: true,
      created_at: true,
    },
  });

  await redis.del(profileCacheKey(id));

  return user;
}
