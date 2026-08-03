import redis from "@/config/redis-client.js";
import { verificationCodeKey } from "@/handler/services/userVerification/setVerificationCode.service.js";

export function deleteVerificationCode(userId: number) {
  return redis.del(verificationCodeKey(userId));
}
