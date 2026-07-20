import { prisma } from "@/config/prisma.js";

export function findActiveRefreshTokensForLogout(userId: number) {
  return prisma.refresh_tokens.findMany({
    where: { user_id: userId, revoked_at: null },
    select: { id: true, token_hash: true },
  });
}
