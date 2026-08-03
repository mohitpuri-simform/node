import { env } from "@/config/env.js";
import { Queue } from "bullmq";
import { QueueName } from "../constants.queue.js";

const redisConfig = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
};

export const emailQueue = new Queue(QueueName.emails, {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});
