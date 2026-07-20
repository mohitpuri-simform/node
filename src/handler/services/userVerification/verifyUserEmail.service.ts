import { prisma } from "@/config/prisma.js";

export function verifyUserEmail(userId: number, codeId: string) {
  return prisma.users.update({
    where: { id: userId },
    data: {
      isEmailVerified: true,
      emailVerificationCodes: {
        delete: { id: codeId },
      },
    },
  });
}
