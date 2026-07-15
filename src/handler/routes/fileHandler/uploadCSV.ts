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
