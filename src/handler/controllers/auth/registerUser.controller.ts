import { ErrorMessage } from "@/constants/errorMessage.constants.js";
import { SuccessMessage } from "@/constants/successMessage.constants.js";
import { StatusCode } from "@/constants/statusCode.constants.js";
import { sendError, sendSuccess } from "@/utils/apiResponse.js";
import { type Request, type Response } from "express";
import argon2 from "argon2";
import z from "zod";
import { registerSchema } from "@/types/auth/registerSchema.js";
import { checkUserExistsByEmailOrUsername } from "@/handler/services/auth/checkUserExistsByEmailOrUsername.service.js";
import { createUser } from "@/handler/services/auth/createUser.service.js";

export async function registerUser(req: Request, res: Response) {
  const parsedBody = registerSchema.safeParse(req.body);
  if (!parsedBody.success) {
    sendError(
      res,
      StatusCode.BadRequest,
      ErrorMessage.Common.ValidationFailed,
      z.flattenError(parsedBody.error),
    );
    return;
  }

  const { email, firstName, lastname, password, username, bio, pronoun } =
    parsedBody.data;

  const existingUser = await checkUserExistsByEmailOrUsername(
    email,
    username,
  );

  if (existingUser) {
    sendError(res, StatusCode.Conflict, ErrorMessage.Auth.UserAlreadyExists);
    return;
  }

  const passwordHash = await argon2.hash(password);

  const user = await createUser({
    email,
    username,
    first_name: firstName,
    last_name: lastname,
    bio: bio ?? null,
    pronoun: pronoun ?? null,
    password_hash: passwordHash,
  });

  sendSuccess(res, StatusCode.Created, SuccessMessage.Auth.UserRegistered, user);
}
