import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { AppError } from "@/errors/AppError.js";
import { pool } from "@/config/data-source.js";
import { Router, type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";

const router = Router();

const registerSchema = z
  .object({
    firstName: z.string(),
    lastname: z.string(),
    username: z
      .string()
      .min(3, "Username must be atleast three characters long"),
    email: z.email(),
    bio: z.string().max(1000, "Bio is too long").optional(),
    pronoun: z.enum(["he/him", "she/her"]).optional(),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

interface UserRow {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  pronoun: string | null;
  created_at: Date;
}

router.post("/auth/register", async (req: Request, res: Response) => {
  const parsedBody = registerSchema.safeParse(req.body);
  if (!parsedBody.success) {
    sendError(
      res,
      StatusCode.BadRequest,
      ErrorMessage.ValidationFailed,
      z.flattenError(parsedBody.error),
    );
    return;
  }

  const { email, firstName, lastname, password, username, bio, pronoun } =
    parsedBody.data;

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1 OR username = $2",
    [email, username],
  );

  if (existingUser.rows.length > 0) {
    sendError(res, StatusCode.Conflict, ErrorMessage.UserAlreadyExists);
    return;
  }

  const passwordHash = await argon2.hash(password);

  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (email, username, first_name, last_name, bio, pronoun, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, email, username, first_name, last_name, bio, pronoun, created_at`,
    [
      email,
      username,
      firstName,
      lastname,
      bio ?? null,
      pronoun ?? null,
      passwordHash,
    ],
  );

  const user = rows[0];
  if (!user) {
    throw new AppError(
      "Failed to register user",
      StatusCode.InternalServerError,
    );
  }

  sendSuccess(res, StatusCode.Created, SuccessMessage.UserRegistered, user);
});

export default router;
