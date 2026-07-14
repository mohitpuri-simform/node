import { Router } from "express";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";

const router = Router();

router.get("/health", (_, res) => {
  sendSuccess(res, StatusCode.Ok, SuccessMessage.ServerRunning);
});

export default router;
