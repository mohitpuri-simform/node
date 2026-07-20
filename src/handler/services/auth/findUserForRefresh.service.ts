import { prisma } from "@/config/prisma.js";

export function findUserForRefresh(id: number) {
  return prisma.users.findUnique({
    where: { id },
    select: { email: true, token_version: true },
  });
}
