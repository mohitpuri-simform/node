import z from "zod";

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export const reportSubscriptionSchema = z
  .object({
    enabled: z.boolean(),
    time: z
      .string()
      .regex(TIME_PATTERN, "time must be in 24-hour HH:mm format")
      .optional(),
    timezone: z
      .string()
      .refine(isValidTimezone, "timezone must be a valid IANA timezone")
      .optional(),
  })
  .refine((data) => !data.enabled || (data.time && data.timezone), {
    message: "time and timezone are required when enabled is true",
    path: ["time"],
  });
