import { reportQueue } from "@/queues/report/reportQueue.js";
import { ReportJobName } from "../constants.queue.js";

export function reportSchedulerId(userId: number): string {
  return `daily-report:${userId}`;
}

export async function upsertReportSchedule(
  userId: number,
  time: string,
  timezone: string,
): Promise<void> {
  const [hour, minute] = time.split(":");

  await reportQueue.upsertJobScheduler(
    reportSchedulerId(userId),
    { pattern: `${minute} ${hour} * * *`, tz: timezone },
    { name: ReportJobName.generateDailyReport, data: { userId } },
  );
}

export function removeReportSchedule(userId: number): Promise<boolean> {
  return reportQueue.removeJobScheduler(reportSchedulerId(userId));
}
