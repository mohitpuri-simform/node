import { parse } from "csv-parse";
import { createReadStream, createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import { Transform } from "stream";
import path from "path";
import { fileURLToPath } from "url";

interface HeroType {
  id: string | undefined;
  superhero_name: string | undefined;
}

export async function parseHerosCSV(filePath: string) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const outputFilePath = path.join(__dirname, "output.csv");
  try {
    let strength = 0;
    let superHero: HeroType = { id: undefined, superhero_name: undefined };

    let batch: HeroType[] = [];

    const heros: HeroType[] = [];
    const BATCH_SIZE = 11;

    const parser = parse({ columns: true, skip_empty_lines: true });

    const transformedData = new Transform({
      objectMode: true,
      async transform(chunk: HeroType, _enc, callback) {
        const power = chunk.superhero_name?.length;

        heros.push(chunk);

        if (power && power > strength) {
          strength = power;
          superHero = { id: chunk.id, superhero_name: chunk.superhero_name };
        }

        batch.push(chunk);
        if (batch.length >= BATCH_SIZE) {
          const toInsert = batch;
          batch = [];
          try {
            await insertHeroesBatch(toInsert);
          } catch (err) {
            return callback(err as Error);
          }
        }
        callback(null, `${chunk.id},${chunk.superhero_name?.toUpperCase()}\n`);
      },
      async flush(callback) {
        if (batch.length > 0) {
          try {
            await insertHeroesBatch(batch);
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

    return { heros: heros, superHero: superHero };
  } catch (err) {
    console.error((err as NodeJS.ErrnoException).message);
    return undefined;
  }
}

async function insertHeroesBatch(
  rows: { id: string | undefined; superhero_name: string | undefined }[],
) {
  console.log(`Inserted batch of ${rows.length} rows`);
}
