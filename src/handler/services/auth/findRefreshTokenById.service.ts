import { prisma } from "@/config/prisma.js";

export function findRefreshTokenById(sessionId: number) {
  return prisma.refresh_tokens.findUnique({
    where: { id: sessionId },
    select: { id: true, user_id: true, revoked_at: true },
  });
}
