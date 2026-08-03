import { createClient } from "redis";
import { env } from "@/config/env.js";
import { createNodeRedisClient } from "bullmq";

const redis = createClient({
  socket: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
  },
});

redis.on("connect", () => console.log("Redis connected"));
redis.on("error", (err) => console.error("Redis error:", err));
export const redisConnection = createNodeRedisClient(redis);

export default redis;
