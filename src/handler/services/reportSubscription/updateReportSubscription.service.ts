import { prisma } from "@/config/prisma.js";

export function updateReportSubscription(
  userId: number,
  data: {
    dailyReportEnabled: boolean;
    dailyReportTime: string | null;
    dailyReportTimezone: string | null;
  },
) {
  return prisma.users.update({
    where: { id: userId },
    data,
    select: {
      dailyReportEnabled: true,
      dailyReportTime: true,
      dailyReportTimezone: true,
    },
  });
}
