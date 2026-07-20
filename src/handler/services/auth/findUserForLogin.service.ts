import { prisma } from "@/config/prisma.js";

export function findUserForLogin(email: string) {
  return prisma.users.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password_hash: true,
      token_version: true,
    },
  });
}
