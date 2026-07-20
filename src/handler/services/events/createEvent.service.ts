import { prisma } from "@/config/prisma.js";
import type { Prisma } from "@/generated/prisma/client.js";

export function createEvent(data: Prisma.eventsUncheckedCreateInput) {
  return prisma.events.create({ data });
}
