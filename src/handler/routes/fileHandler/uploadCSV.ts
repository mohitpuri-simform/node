import { Router, type Request, type Response } from "express";
import multer from "multer";
import { parseHerosCSV } from "@/utils/parseHerosCSV.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendSuccess, sendError } from "@/utils/apiResponse.js";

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
  uploadFile.single(fileUplaodKey),
  async (req: Request, res: Response) => {
    if (!req.file) {
      sendError(res, StatusCode.BadRequest, ErrorMessage.NoFileUploaded);
      return;
    }
    const result = await parseHerosCSV(req.file.path, req);
    sendSuccess(res, StatusCode.Ok, SuccessMessage.CsvParsed, result);
  },
);

export default router;
