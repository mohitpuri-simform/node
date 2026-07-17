import { Router, type Request, type Response } from "express";
import path from "path";

const router = Router();

/**
 * @swagger
 * /sample-csv:
 *   get:
 *     summary: Download a sample CSV template for bulk event import
 *     tags: [File Handler]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sample CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get("/sample-csv", (_req: Request, res: Response) => {
  const filePath = path.join(process.cwd(), "eventData.csv");

  res.download(filePath, "events_sample.csv");
});

export default router;
