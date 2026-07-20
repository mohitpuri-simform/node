import { prisma } from "@/config/prisma.js";

export function findUserProfile(id: number) {
  return prisma.users.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      username: true,
      first_name: true,
      last_name: true,
      bio: true,
      pronoun: true,
      created_at: true,
    },
  });
}
