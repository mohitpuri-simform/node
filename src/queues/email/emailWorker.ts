import { Worker } from "bullmq";
import { env } from "@/config/env.js";
import { transporter } from "@/config/nodemailer.js";
import { render } from "@/emails/renderEmail.js";
import type { SendVerificationEmailJobData } from "@/types/email/emailJob.types.js";
import { EmailJobName, QueueName } from "../constants.queue.js";
import { redisConnection } from "@/config/redis-client.js";

export const emailWorker = new Worker(
  QueueName.emails,
  async (job) => {
    switch (job.name) {
      case EmailJobName.sendVerificationEmail: {
        const { to, otp, ttlMinutes } =
          job.data as SendVerificationEmailJobData;

        const html = await render("emailVerification", {
          OTP_CODE: otp,
          TTL: ttlMinutes,
        });

        await transporter.sendMail({
          from: env.MAIL_FROM,
          to,
          subject: "Verify your email",
          html,
        });
        break;
      }
      default:
        throw new Error(`Unknown email job: ${job.name}`);
    }
  },
  { connection: redisConnection },
);

emailWorker.on("completed", (job) => {
  console.log(`Email job ${job.id} (${job.name}) completed`);
});

emailWorker.on("failed", (job, err) => {
  console.error(`Email job ${job?.id} (${job?.name}) failed:`, err);
});
