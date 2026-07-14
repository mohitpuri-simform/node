import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { pool } from "@/config/data-source.js";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";

const router = Router();

type Payload = {
  id: string;
};

interface RefreshTokenRow {
  id: number;
  token_hash: string;
}

router.post("/logout", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE] as
    | string
    | undefined;

  if (refreshToken) {
    const payload = jwt.decode(refreshToken) as Payload | null;

    if (payload?.id) {
      const { rows } = await pool.query<RefreshTokenRow>(
        "SELECT id, token_hash FROM refresh_tokens WHERE user_id = $1",
        [payload.id],
      );

      for (const row of rows) {
        if (await argon2.verify(row.token_hash, refreshToken)) {
          await pool.query("DELETE FROM refresh_tokens WHERE id = $1", [
            row.id,
          ]);
          break;
        }
      }
    }
  }

  res.clearCookie(REFRESH_TOKEN_COOKIE, refreshTokenCookieOptions);
  sendSuccess(res, StatusCode.Ok, SuccessMessage.LogoutSuccessful);
});

export default router;
