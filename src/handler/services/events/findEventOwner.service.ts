import { prisma } from "@/config/prisma.js";

export function findEventOwner(id: number) {
  return prisma.events.findUnique({
    where: { id },
    select: { user_id: true },
  });
}
