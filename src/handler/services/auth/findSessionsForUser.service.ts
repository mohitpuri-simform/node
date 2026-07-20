import { prisma } from "@/config/prisma.js";

export function findSessionsForUser(userId: number) {
  return prisma.refresh_tokens.findMany({
    where: { user_id: userId, revoked_at: null },
    select: {
      id: true,
      token_hash: true,
      device_name: true,
      ip_address: true,
      created_at: true,
      expires_at: true,
    },
    orderBy: { created_at: "desc" },
  });
}
