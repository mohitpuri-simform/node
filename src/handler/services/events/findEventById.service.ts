import { prisma } from "@/config/prisma.js";

export function findEventById(id: number) {
  return prisma.events.findUnique({ where: { id } });
}
