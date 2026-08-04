import "./queues/email/emailWorker.js";
import "./queues/report/reportWorker.js";
import { log } from "console";
import http from "http";
import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import healthRoutes from "./handler/routes/health.routes.js";
import { API_VERSION } from "./constants/apiVersion.js";
import fileHandlerRoutes from "./handler/routes/fileHandler.routes.js";
import authRoutes from "./handler/routes/auth.routes.js";
import playbackRoutes from "./handler/routes/playback.routes.js";
import { limiter } from "./utils/rateLimitter.js";
import { secureApp } from "./config/helmet.js";
import { errorHandler } from "./middleware/errorHandler/errorHandler.js";
import { env } from "./config/env.js";
import eventsRoutes from "./handler/routes/events.routes.js";
import userVerificationRoutes from "./handler/routes/userVerification.routes.js";
import reportSubscriptionRoutes from "./handler/routes/reportSubscription.routes.js";
import redis from "./config/redis-client.js";
import { createSocketServer } from "./config/socket.js";
import { syncReportSchedules } from "./queues/report/syncReportSchedules.js";
import { bullBoardAdapter } from "./config/bullBoard.js";
import { checkBasicAuth } from "./middleware/Auth/checkBasicAuth.js";
import { httpLogger } from "./middleware/logger/httpLogger.js";

const port = env.PORT;
const app = express();

try {
  await redis.connect();
} catch (err) {
  console.error("Failed to connect to Redis, exiting:", err);
  process.exit(1);
}

await syncReportSchedules();

app.use(httpLogger);
app.use(express.json());
app.use(secureApp);
app.use(limiter);
app.use(cookieParser());

// swagger docs -> public
app.use(`${API_VERSION}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// queue dashboard -> basic auth protected
app.use(
  `${API_VERSION}/queues`,
  checkBasicAuth,
  bullBoardAdapter.getRouter(),
);

app.use(API_VERSION, authRoutes);
app.use(API_VERSION, eventsRoutes);
app.use(API_VERSION, fileHandlerRoutes);
app.use(API_VERSION, userVerificationRoutes);
app.use(API_VERSION, reportSubscriptionRoutes);
app.use(API_VERSION, playbackRoutes);
app.use(API_VERSION, healthRoutes);

// ! Global catch -> Always Keep at end
app.use(errorHandler);

const httpServer = http.createServer(app);
await createSocketServer(httpServer);

httpServer.listen(port, () => {
  log(`Server runnning on port ${port}`);
});
