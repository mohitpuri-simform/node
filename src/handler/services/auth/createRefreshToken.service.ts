import { prisma } from "@/config/prisma.js";

export function createRefreshToken(data: {
  user_id: number;
  token_hash: string;
  expires_at: Date;
  device_name: string;
  ip_address: string | null;
}) {
  return prisma.refresh_tokens.create({ data });
}
