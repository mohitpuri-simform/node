import { prisma } from "@/config/prisma.js";
import type { Prisma } from "@/generated/prisma/client.js";

export function updateEvent(id: number, data: Prisma.eventsUpdateInput) {
  return prisma.events.update({ where: { id }, data });
}
