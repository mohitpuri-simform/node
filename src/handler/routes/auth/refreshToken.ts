import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { AppError } from "@/errors/AppError.js";
import { sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import { pool } from "@/config/data-source.js";
import argon2 from "argon2";
import { REFRESH_TOKEN_COOKIE } from "@/constants/cookie.constants.js";

const router = Router();

type Payload = {
  id: string;
};

interface RefreshTokenRow {
  id: number;
  token_hash: string;
  expires_at: Date;
}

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

  const { rows } = await pool.query<RefreshTokenRow>(
    `
    SELECT id, token_hash, expires_at
    FROM refresh_tokens
    WHERE user_id = $1
    `,
    [payload.id],
  );

  let matchedToken: RefreshTokenRow | undefined;
  for (const row of rows) {
    if (await argon2.verify(row.token_hash, refreshToken)) {
      matchedToken = row;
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
    await pool.query("DELETE FROM refresh_tokens WHERE id = $1", [
      matchedToken.id,
    ]);
    throw new AppError(
      ErrorMessage.UnauthorizedAccessDenied,
      StatusCode.Unauthorized,
    );
  }

  const accessToken = jwt.sign({ id: payload.id }, env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.AccessTokenRefreshed, {
    accessToken,
  });
});

export default router;
