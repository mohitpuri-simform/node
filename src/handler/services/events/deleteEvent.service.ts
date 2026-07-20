import { prisma } from "@/config/prisma.js";

export function deleteEvent(id: number) {
  return prisma.events.delete({ where: { id } });
}
