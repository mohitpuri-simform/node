import { Queue } from "bullmq";
import { QueueName } from "../constants.queue.js";
import { redisConnection } from "@/config/redis-client.js";

export const emailQueue = new Queue(QueueName.emails, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});
