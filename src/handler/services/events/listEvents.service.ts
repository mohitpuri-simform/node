import { prisma } from "@/config/prisma.js";
import type { Prisma } from "@/generated/prisma/client.js";

export function listEvents(
  where: Prisma.eventsWhereInput,
  orderBy: Prisma.eventsOrderByWithRelationInput,
) {
  return prisma.events.findMany({ where, orderBy });
}
