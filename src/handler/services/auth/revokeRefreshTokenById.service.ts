import { prisma } from "@/config/prisma.js";

export function revokeRefreshTokenById(id: number) {
  return prisma.refresh_tokens.update({
    where: { id },
    data: { revoked_at: new Date() },
  });
}
