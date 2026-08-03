import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { getReportSubscription } from "@/handler/controllers/reportSubscription/getReportSubscription.controller.js";
import { updateReportSubscription } from "@/handler/controllers/reportSubscription/updateReportSubscription.controller.js";

const router = Router();

/**
 * @swagger
 * /report-subscription:
 *   get:
 *     summary: Get the current user's daily event-report subscription
 *     tags: [ReportSubscription]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Report subscription retrieved successfully
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/report-subscription", checkBearerToken, getReportSubscription);

/**
 * @swagger
 * /report-subscription:
 *   patch:
 *     summary: Opt in or out of the daily event-report email
 *     description: When enabled, requires time (24-hour HH:mm) and timezone (IANA name, e.g. Asia/Kolkata). A CSV of that day's events is emailed at that time daily; days with no events are skipped.
 *     tags: [ReportSubscription]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [enabled]
 *             properties:
 *               enabled:
 *                 type: boolean
 *               time:
 *                 type: string
 *                 example: "09:00"
 *               timezone:
 *                 type: string
 *                 example: "Asia/Kolkata"
 *     responses:
 *       200:
 *         description: Report subscription updated successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.patch(
  "/report-subscription",
  checkBearerToken,
  updateReportSubscription,
);

export default router;
