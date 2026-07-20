import { prisma } from "@/config/prisma.js";

export function createVerificationCode(data: {
  expires_at: Date;
  hashed_verification_code: string;
  user_id: number;
}) {
  return prisma.email_verification_codes.create({ data });
}
