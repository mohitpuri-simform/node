import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { getPlaybackStateController } from "@/handler/controllers/playback/getPlaybackState.controller.js";
import { getPlaybackDevicesController } from "@/handler/controllers/playback/getPlaybackDevices.controller.js";

const router = Router();

/**
 * @swagger
 * /playback/state:
 *   get:
 *     summary: Get the current user's live playback state
 *     description: Read-only hydration endpoint for clients that haven't opened the Socket.IO connection yet. Play/pause/transfer are Socket.IO-only.
 *     tags: [Playback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Playback state retrieved successfully
 *       401:
 *         description: Unauthorized access denied
 */
router.get("/playback/state", checkBearerToken, getPlaybackStateController);

/**
 * @swagger
 * /playback/devices:
 *   get:
 *     summary: List the current user's connected playback devices
 *     tags: [Playback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Devices retrieved successfully
 *       401:
 *         description: Unauthorized access denied
 */
router.get(
  "/playback/devices",
  checkBearerToken,
  getPlaybackDevicesController,
);

export default router;
