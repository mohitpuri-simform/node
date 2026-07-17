import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";
import { prisma } from "@/config/prisma.js";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import {
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE_MS,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";
import { getClientIp, getDeviceName } from "@/utils/deviceInfo.js";

const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in and receive an access token
 *     description: Sets an httpOnly refresh token cookie and returns a short-lived access token. The refresh token is tied to the requesting device (name and IP are captured for session management).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized access denied
 */
router.post("/auth/login", async (req: Request, res: Response) => {
  const parsedBody = loginSchema.safeParse(req.body);
  if (!parsedBody.success) {
    sendError(
      res,
      StatusCode.BadRequest,
      ErrorMessage.ValidationFailed,
      z.flattenError(parsedBody.error),
    );
    return;
  }

  const { email, password } = parsedBody.data;

  const user = await prisma.users.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password_hash: true,
      token_version: true,
    },
  });

  if (!user) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.UnauthorizedAccessDenied,
    );
    return;
  }

  const passwordMatches = await argon2.verify(user.password_hash, password);
  if (!passwordMatches) {
    sendError(
      res,
      StatusCode.Unauthorized,
      ErrorMessage.UnauthorizedAccessDenied,
    );
    return;
  }

  const accessToken = jwt.sign(
    { id: user.id, email: user.email, tokenVersion: user.token_version },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const refreshToken = jwt.sign({ id: user.id }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  const hasedRefreshToken = await argon2.hash(refreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

  await prisma.refresh_tokens.create({
    data: {
      user_id: user.id,
      token_hash: hasedRefreshToken,
      expires_at: expiresAt,
      device_name: getDeviceName(req),
      ip_address: getClientIp(req),
    },
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...refreshTokenCookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.LoginSuccessful, {
    accessToken,
  });
});

export default router;
