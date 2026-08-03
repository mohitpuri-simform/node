import { prisma } from "@/config/prisma.js";
import { upsertReportSchedule } from "@/queues/report/reportScheduler.js";

export async function syncReportSchedules(): Promise<void> {
  const subscribedUsers = await prisma.users.findMany({
    where: {
      dailyReportEnabled: true,
      dailyReportTime: { not: null },
      dailyReportTimezone: { not: null },
    },
    select: { id: true, dailyReportTime: true, dailyReportTimezone: true },
  });

  await Promise.all(
    subscribedUsers.map((user) =>
      upsertReportSchedule(
        user.id,
        user.dailyReportTime as string,
        user.dailyReportTimezone as string,
      ),
    ),
  );
}
