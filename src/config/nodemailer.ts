import nodemailer from "nodemailer";
import { env } from "./env.js";

export const transporter = nodemailer.createTransport(
  env.NODE_ENV === "development"
    ? {
        host: "localhost",
        port: 1025,
      }
    : {
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT),
        secure: env.SMTP_SECURE === "true",
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      },
);
