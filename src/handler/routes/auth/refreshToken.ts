import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import { prisma } from "@/config/prisma.js";
import argon2 from "argon2";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";

const router = Router();

type Payload = {
  id: number;
};

/**
 * @swagger
 * /refresh-token:
 *   post:
 *     summary: Exchange a valid refresh token cookie for a new access token
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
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
 *       401:
 *         description: Refresh token missing, invalid, expired, or revoked
 */
router.post("/refresh-token", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;
  if (!refreshToken) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  let payload: Payload;
  try {
    payload = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as Payload;
  } catch {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const tokens = await prisma.refresh_tokens.findMany({
    where: { user_id: payload.id, revoked_at: null },
    select: { id: true, token_hash: true, expires_at: true },
  });

  let matchedToken: (typeof tokens)[number] | undefined;
  for (const token of tokens) {
    if (await argon2.verify(token.token_hash, refreshToken)) {
      matchedToken = token;
      break;
    }
  }

  if (!matchedToken) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  if (matchedToken.expires_at.getTime() < Date.now()) {
    await prisma.refresh_tokens.update({
      where: { id: matchedToken.id },
      data: { revoked_at: new Date() },
    });
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const user = await prisma.users.findUnique({
    where: { id: payload.id },
    select: { email: true, token_version: true },
  });

  if (!user) {
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const accessToken = jwt.sign(
    { id: payload.id, email: user.email, tokenVersion: user.token_version },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );

  sendSuccess(res, StatusCode.Ok, SuccessMessage.AccessTokenRefreshed, {
    accessToken,
  });
});

export default router;
