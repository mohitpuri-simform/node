import { prisma } from "@/config/prisma.js";

export function verifyUserEmail(userId: number) {
  return prisma.users.update({
    where: { id: userId },
    data: { isEmailVerified: true },
  });
}
