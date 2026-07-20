import { prisma } from "@/config/prisma.js";

export function revokeAllUserSessions(userId: number) {
  return prisma.$transaction([
    prisma.users.update({
      where: { id: userId },
      data: { token_version: { increment: 1 } },
    }),
    prisma.refresh_tokens.updateMany({
      where: { user_id: userId, revoked_at: null },
      data: { revoked_at: new Date() },
    }),
  ]);
}
