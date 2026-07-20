import { Router } from "express";
import multer from "multer";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { uploadCsv } from "@/handler/controllers/fileHandler/uploadCsv.controller.js";
import { downloadSampleCsv } from "@/handler/controllers/fileHandler/downloadSampleCsv.controller.js";

const router = Router();
const uploadFile = multer({ dest: "uploads/" });
const fileUplaodKey = "eventData";

/**
 * @swagger
 * /upload-csv:
 *   post:
 *     summary: Bulk-import events from a CSV file
 *     description: Streams and parses the uploaded CSV in batches, validating each row against the event schema, and creates one event per valid row for the current user.
 *     tags: [File Handler]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [eventData]
 *             properties:
 *               eventData:
 *                 type: string
 *                 format: binary
 *                 description: CSV file with columns matching the event schema (title, description, start_time, end_time, all_day, location, event_type)
 *     responses:
 *       200:
 *         description: CSV parsed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       400:
 *         description: No file uploaded, or a row failed event schema validation
 *       401:
 *         description: Unauthorized access denied
 */
router.post(
  "/upload-csv",
  checkBearerToken,
  uploadFile.single(fileUplaodKey),
  uploadCsv,
);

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
router.get(
  "/sample-csv",
  checkBearerToken,
  downloadSampleCsv,
);

export default router;
