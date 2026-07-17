import { Router } from "express";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check that the server is up and running
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Server is up and running
 */
router.get("/health", (_, res) => {
  sendSuccess(res, StatusCode.Ok, SuccessMessage.ServerRunning);
});

export default router;
