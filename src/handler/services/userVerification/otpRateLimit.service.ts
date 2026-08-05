import redis from "@/config/redis-client.js";
import { AppError } from "@/errors/AppError.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";

const MAX_OTP_REQUESTS = 5;
const WINDOW_SECONDS = 2 * 60;

// Atomic INCR + conditional EXPIRE so concurrent requests can't bypass the window.
// Returns -1 when allowed, or the key's remaining TTL (seconds) when the limit is hit.
const RATE_LIMIT_SCRIPT = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[2])
end
if current > tonumber(ARGV[1]) then
  return redis.call("TTL", KEYS[1])
end
return -1
`;

function otpRateLimitKey(userId: number) {
  return `user:email-verification-rate-limit:${userId}`;
}

export async function enforceOtpRateLimit(userId: number) {
  const retryAfterSeconds = (await redis.eval(RATE_LIMIT_SCRIPT, {
    keys: [otpRateLimitKey(userId)],
    arguments: [MAX_OTP_REQUESTS.toString(), WINDOW_SECONDS.toString()],
  })) as number;

  if (retryAfterSeconds >= 0) {
    throw new AppError(
      ErrorMessage.Common.TooManyRequests,
      StatusCode.TooManyRequests,
      { retryAfterSeconds },
    );
  }
}
