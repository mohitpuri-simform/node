import z from "zod";

export const eventSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  start_time: z.iso.datetime({ error: "Invalid Start Date time" }),
  end_time: z.iso.datetime({ error: "Invalid End Date and time" }),
  all_day: z.enum(["yes", "no"]).optional(),
  location: z.string().optional(),
  event_type: z.enum([
    "MEETING",
    "PERSONAL",
    "HOLIDAY",
    "SOCIAL",
    "BIRTHDAY",
    "REMINDER",
  ]),
});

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
