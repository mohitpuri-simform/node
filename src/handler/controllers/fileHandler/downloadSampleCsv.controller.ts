import path from "path";
import { type Request, type Response } from "express";

export function downloadSampleCsv(_req: Request, res: Response) {
  const filePath = path.join(process.cwd(), "eventData.csv");
  res.download(filePath, "events_sample.csv");
}
