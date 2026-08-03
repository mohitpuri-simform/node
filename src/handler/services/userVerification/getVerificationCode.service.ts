import redis from "@/config/redis-client.js";
import { verificationCodeKey } from "@/handler/services/userVerification/setVerificationCode.service.js";

export function getVerificationCode(userId: number) {
  return redis.get(verificationCodeKey(userId));
}
