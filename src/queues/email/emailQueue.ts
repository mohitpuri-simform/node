import { Queue, QueueEvents } from "bullmq";
import { QueueName } from "../constants.queue.js";
import { env } from "@/config/env.js";

export const emailQueue = new Queue(QueueName.emails, {
  connection: { host: env.REDIS_HOST, port: env.REDIS_PORT },
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});

export const emailQueueEvents = new QueueEvents(QueueName.emails, {
  connection: { host: env.REDIS_HOST, port: env.REDIS_PORT },
});
