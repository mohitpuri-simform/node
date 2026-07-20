import { prisma } from "@/config/prisma.js";

export function findVerificationCodeByUserId(userId: number) {
  return prisma.email_verification_codes.findFirst({
    where: { user_id: userId },
  });
}
