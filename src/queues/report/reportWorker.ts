import { Worker } from "bullmq";
import { env } from "@/config/env.js";
import { prisma } from "@/config/prisma.js";
import { transporter } from "@/config/nodemailer.js";
import { zonedTodayRange } from "@/utils/zonedDayRange.js";
import { buildEventsCsv } from "@/handler/services/reports/buildEventsCsv.service.js";
import { QueueName, ReportJobName } from "../constants.queue.js";

export const reportWorker = new Worker(
  QueueName.reports,
  async (job) => {
    if (job.name !== ReportJobName.generateDailyReport) {
      throw new Error(`Unknown report job: ${job.name}`);
    }

    const { userId } = job.data as { userId: number };

    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { email: true, dailyReportEnabled: true, dailyReportTimezone: true },
    });

    if (!user || !user.dailyReportEnabled || !user.dailyReportTimezone) return;

    const { start, end, dateLabel } = zonedTodayRange(user.dailyReportTimezone);

    const events = await prisma.events.findMany({
      where: { user_id: userId, start_time: { gte: start, lt: end } },
      orderBy: { start_time: "asc" },
    });

    if (events.length === 0) return;

    const csv = buildEventsCsv(events);

    await transporter.sendMail({
      from: env.MAIL_FROM,
      to: user.email,
      subject: `Your events for ${dateLabel}`,
      text: `Attached is your event report for ${dateLabel}.`,
      attachments: [
        { filename: `events-${dateLabel}.csv`, content: csv, contentType: "text/csv" },
      ],
    });
  },
  { connection: { host: env.REDIS_HOST, port: env.REDIS_PORT } },
);

reportWorker.on("completed", (job) => {
  console.log(`Report job ${job.id} (${job.name}) completed`);
});

reportWorker.on("failed", (job, err) => {
  console.error(`Report job ${job?.id} (${job?.name}) failed:`, err);
});
