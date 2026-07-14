import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { Router, type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";
import { pool } from "@/config/data-source.js";

const loginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

interface UserRow {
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
    "SELECT email,password_hash FROM users WHERE email = $1",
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

  sendSuccess(res, StatusCode.Ok, SuccessMessage.LoginSuccessful);
});

export default router;
