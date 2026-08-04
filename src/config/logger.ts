import pino, { type LoggerOptions } from "pino";
import { env } from "@/config/env.js";

const isDev = env.NODE_ENV === "development";

const options: LoggerOptions = {
  level: isDev ? "debug" : "info",
  ...(isDev && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    },
  }),
};

export const logger = pino(options);
