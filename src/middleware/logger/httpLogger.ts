import { pinoHttp } from "pino-http";
import { logger } from "@/config/logger.js";
import { API_VERSION } from "@/constants/apiVersion.js";

export const httpLogger = pinoHttp({
  logger,
  autoLogging: {
    ignore: (req) => req.url === `${API_VERSION}/health`,
  },
});
