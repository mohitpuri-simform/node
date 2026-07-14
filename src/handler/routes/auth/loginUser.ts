import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";
import { pool } from "@/config/data-source.js";
import jwt from "jsonwebtoken";
import { env } from "@/config/env.js";
import { AppError } from "@/errors/AppError.js";
import {
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE_MS,
  refreshTokenCookieOptions,
} from "@/constants/cookie.constants.js";

const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
}

const router = Router();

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

  const existingUser = await pool.query<UserRow>(
    "SELECT id,email,password_hash FROM users WHERE email = $1",
    [email],
  );

  const user = existingUser.rows[0];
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
    { id: user.id, email: user.email },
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

  const { rows } = await pool.query(
    "INSERT INTO refresh_tokens (user_id,token_hash,expires_at) VALUES($1,$2,$3) RETURNING id",
    [user.id, hasedRefreshToken, expiresAt],
  );

  const refreshTokenInDB = rows[0];
  if (!refreshTokenInDB) {
    throw new AppError(
      "Failed to register refresh token",
      StatusCode.InternalServerError,
    );
  }

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...refreshTokenCookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
  });

  sendSuccess(res, StatusCode.Ok, SuccessMessage.LoginSuccessful, {
    accessToken,
  });
});

export default router;
