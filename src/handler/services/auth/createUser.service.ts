import { prisma } from "@/config/prisma.js";

export function createUser(data: {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  pronoun: string | null;
  password_hash: string;
}) {
  return prisma.users.create({
    data,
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
