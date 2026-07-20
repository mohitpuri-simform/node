import { type Request, type Response } from "express";
import { parseHerosCSV } from "@/utils/parseHerosCSV.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendSuccess, sendError } from "@/utils/apiResponse.js";

export async function uploadCsv(req: Request, res: Response) {
  if (!req.file) {
    sendError(res, StatusCode.BadRequest, ErrorMessage.FileHandler.NoFileUploaded);
    return;
  }
  const result = await parseHerosCSV(req.file.path, req);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.FileHandler.CsvParsed, result);
}
