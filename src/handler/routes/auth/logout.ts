import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { prisma } from "@/config/prisma.js";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";

const router = Router();

type Payload = {
  id: number;
};

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Log out the current device
 *     description: Revokes the refresh token tied to this device's cookie and clears the cookie. Other devices remain logged in.
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post("/logout", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  if (refreshToken) {
    const payload = jwt.decode(refreshToken) as Payload | null;

    if (payload?.id) {
      const tokens = await prisma.refresh_tokens.findMany({
        where: { user_id: payload.id, revoked_at: null },
        select: { id: true, token_hash: true },
      });

      for (const token of tokens) {
        if (await argon2.verify(token.token_hash, refreshToken)) {
          await prisma.refresh_tokens.update({
            where: { id: token.id },
            data: { revoked_at: new Date() },
          });
          break;
        }
      }
    }
  }

  res.clearCookie(REFRESH_TOKEN_COOKIE, refreshTokenCookieOptions);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.LogoutSuccessful);
});

export default router;
