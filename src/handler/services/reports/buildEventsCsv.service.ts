import { stringify } from "csv-stringify/sync";
import type { events } from "@/generated/prisma/client.js";

const COLUMNS = [
  "id",
  "title",
  "description",
  "start_time",
  "end_time",
  "all_day",
  "location",
  "event_type",
] as const;

export function buildEventsCsv(events: events[]): string {
  return stringify(
    events.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description ?? "",
      start_time: event.start_time.toISOString(),
      end_time: event.end_time.toISOString(),
      all_day: event.all_day,
      location: event.location ?? "",
      event_type: event.event_type,
    })),
    { header: true, columns: COLUMNS },
  );
}
