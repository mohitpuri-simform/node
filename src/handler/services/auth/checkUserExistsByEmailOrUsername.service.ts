import { prisma } from "@/config/prisma.js";

export function checkUserExistsByEmailOrUsername(
  email: string,
  username: string,
) {
  return prisma.users.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });
}
