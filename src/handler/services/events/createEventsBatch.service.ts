import { prisma } from "@/config/prisma.js";
import type { Prisma } from "@/generated/prisma/client.js";

export function createEventsBatch(rows: Prisma.eventsCreateManyInput[]) {
  if (rows.length === 0) {
    return Promise.resolve([]);
  }
  return prisma.events.createManyAndReturn({ data: rows });
}
