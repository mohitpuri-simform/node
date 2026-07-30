import { prisma } from "@/config/prisma.js";

export function checkUsernameTaken(username: string, excludeUserId: number) {
  return prisma.users.findFirst({
    where: { username, NOT: { id: excludeUserId } },
    select: { id: true },
  });
}
