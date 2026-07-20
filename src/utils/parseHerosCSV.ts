import { type Request } from "express";
import { parse } from "csv-parse";
import { createReadStream, createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import { Transform } from "stream";
import path from "path";
import { fileURLToPath } from "url";
import z from "zod";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { eventSchema } from "@/types/events/eventSchema.js";
import { createEventsBatch } from "@/handler/services/events/createEventsBatch.service.js";

type EventType = z.infer<typeof eventSchema>;

export async function parseHerosCSV(filePath: string, req: Request) {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(
      ErrorMessage.Common.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const outputFilePath = path.join(__dirname, "output.csv");

  let batch: EventType[] = [];
  const createdEvents: CreatedEvent[] = [];
  let rowNumber = 0;

  const BATCH_SIZE = 11;

  const parser = parse({ columns: true, skip_empty_lines: true });

  const transformedData = new Transform({
    objectMode: true,
    async transform(chunk: Record<string, string>, _enc, callback) {
      rowNumber += 1;
      const parsedRow = eventSchema.safeParse(chunk);
      if (!parsedRow.success) {
        return callback(
          new AppError(
            `${ErrorMessage.Common.ValidationFailed} at row ${rowNumber}`,
            StatusCode.BadRequest,
            z.flattenError(parsedRow.error),
          ),
        );
      }

      batch.push(parsedRow.data);
      if (batch.length >= BATCH_SIZE) {
        const toInsert = batch;
        batch = [];
        try {
          createdEvents.push(...(await insertHeroesBatch(toInsert, userId)));
        } catch (err) {
          return callback(err as Error);
        }
      }
      callback();
    },
    async flush(callback) {
      if (batch.length > 0) {
        try {
          createdEvents.push(...(await insertHeroesBatch(batch, userId)));
        } catch (err) {
          return callback(err as Error);
        }
      }
      callback();
    },
  });

  await pipeline(
    createReadStream(filePath),
    parser,
    transformedData,
    createWriteStream(outputFilePath),
  );

  return createdEvents;
}

type CreatedEvent = Awaited<
  ReturnType<typeof createEventsBatch>
>[number];

async function insertHeroesBatch(
  rows: EventType[],
  userId: number,
): Promise<CreatedEvent[]> {
  if (rows.length === 0) {
    return [];
  }

  return createEventsBatch(
    rows.map((row) => ({
      title: row.title,
      description: row.description ?? null,
      start_time: row.start_time,
      end_time: row.end_time,
      all_day: row.all_day === "no" ? false : true,
      location: row.location ?? null,
      event_type: row.event_type,
      user_id: userId,
    })),
  );
}
