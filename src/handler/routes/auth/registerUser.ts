import { StatusCode } from "@/constants/statusCode.constants.js";
import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { prisma } from "@/config/prisma.js";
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

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastname, username, email, password, confirmPassword]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastname:
 *                 type: string
 *               username:
 *                 type: string
 *                 minLength: 3
 *               email:
 *                 type: string
 *                 format: email
 *               bio:
 *                 type: string
 *                 maxLength: 1000
 *               pronoun:
 *                 type: string
 *                 enum: [he/him, she/her]
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: Must contain at least one uppercase letter and one digit
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation failed
 *       409:
 *         description: A user with this email or username already exists
 */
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

  const existingUser = await prisma.users.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });

  if (existingUser) {
    sendError(res, StatusCode.Conflict, ErrorMessage.UserAlreadyExists);
    return;
  }

  const passwordHash = await argon2.hash(password);

  const user = await prisma.users.create({
    data: {
      email,
      username,
      first_name: firstName,
      last_name: lastname,
      bio: bio ?? null,
      pronoun: pronoun ?? null,
      password_hash: passwordHash,
    },
    select: {
      id: true,
      email: true,
      username: true,
      first_name: true,
      last_name: true,
      bio: true,
      pronoun: true,
      created_at: true,
    },
  });

  sendSuccess(res, StatusCode.Created, SuccessMessage.UserRegistered, user);
});

export default router;
