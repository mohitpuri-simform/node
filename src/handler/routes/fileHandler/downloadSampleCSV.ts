import { Router, type Request, type Response } from "express";
import path from "path";

const router = Router();

router.get("/sample-csv", (_req: Request, res: Response) => {
  const filePath = path.join(process.cwd(), "eventData.csv");

  res.download(filePath, "events_sample.csv");
});

export default router;
