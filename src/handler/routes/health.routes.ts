import { Router } from "express";
import { checkBearerToken } from "@/middleware/Auth/checkBearerToken.js";
import { checkHealth } from "@/handler/controllers/health/checkHealth.controller.js";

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
router.get("/health", checkBearerToken, checkHealth);

export default router;
