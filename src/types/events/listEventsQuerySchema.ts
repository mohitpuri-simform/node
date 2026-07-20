import z from "zod";

export const listEventsQuerySchema = z
  .object({
    year: z.coerce.number().int().min(1970).max(9999).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    week: z.coerce.number().int().min(1).max(53).optional(),
    event_type: z
      .enum([
        "MEETING",
        "PERSONAL",
        "HOLIDAY",
        "SOCIAL",
        "BIRTHDAY",
        "REMINDER",
      ])
      .optional(),
  })
  .refine((data) => !(data.month !== undefined && data.week !== undefined), {
    message: "Provide either month or week, not both",
    path: ["month"],
  });
