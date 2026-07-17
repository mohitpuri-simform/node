import swaggerJsdoc from "swagger-jsdoc";
import { env } from "@/config/env.js";
import { API_VERSION } from "@/constants/apiVersion.js";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Backend API",
      version: "1.0.0",
      description: "API documentation for auth, events, and file handling routes",
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}${API_VERSION}`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "refreshToken",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer" },
            email: { type: "string", format: "email" },
            username: { type: "string" },
            first_name: { type: "string" },
            last_name: { type: "string" },
            bio: { type: "string", nullable: true },
            pronoun: { type: "string", nullable: true, enum: ["he/him", "she/her", null] },
            isEmailVerified: { type: "boolean" },
            created_at: { type: "string", format: "date-time" },
          },
        },
        Event: {
          type: "object",
          properties: {
            id: { type: "integer" },
            title: { type: "string" },
            description: { type: "string", nullable: true },
            start_time: { type: "string", format: "date-time" },
            end_time: { type: "string", format: "date-time" },
            all_day: { type: "boolean" },
            location: { type: "string", nullable: true },
            event_type: {
              type: "string",
              enum: [
                "MEETING",
                "PERSONAL",
                "HOLIDAY",
                "SOCIAL",
                "BIRTHDAY",
                "REMINDER",
              ],
            },
            user_id: { type: "integer" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },
      },
    },
  },
  apis: [
    "./src/handler/routes/**/*.ts",
    "./dist/handler/routes/**/*.js",
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
