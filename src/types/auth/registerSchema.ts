import z from "zod";

export const registerSchema = z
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
