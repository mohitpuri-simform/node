import { prisma } from "@/config/prisma.js";

export function getReportSubscription(userId: number) {
  return prisma.users.findUnique({
    where: { id: userId },
    select: {
      dailyReportEnabled: true,
      dailyReportTime: true,
      dailyReportTimezone: true,
    },
  });
}
