import redis from "@/config/redis-client.js";

export function verificationCodeKey(userId: number) {
  return `user:email-verification:${userId}`;
}

export async function setVerificationCode(
  userId: number,
  hashedCode: string,
  ttlSeconds: number,
) {
  await redis.set(verificationCodeKey(userId), hashedCode, {
    EX: ttlSeconds,
  });
}
