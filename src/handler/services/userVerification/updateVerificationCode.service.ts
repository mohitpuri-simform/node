import { prisma } from "@/config/prisma.js";

export function updateVerificationCode(
  id: string,
  data: { hashed_verification_code: string; expires_at: Date },
) {
  return prisma.email_verification_codes.update({
    where: { id },
    data: { ...data, attempts: { increment: 1 } },
  });
}
