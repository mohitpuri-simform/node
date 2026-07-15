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
