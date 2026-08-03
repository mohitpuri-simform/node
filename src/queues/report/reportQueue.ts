import { Queue } from "bullmq";
import { env } from "@/config/env.js";
import { QueueName } from "../constants.queue.js";

export const reportQueue = new Queue(QueueName.reports, {
  connection: { host: env.REDIS_HOST, port: env.REDIS_PORT },
});
