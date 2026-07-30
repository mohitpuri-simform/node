import z from "zod";

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastname: z.string().min(1).optional(),
  username: z
    .string()
    .min(3, "Username must be atleast three characters long")
    .optional(),
  bio: z.string().max(1000, "Bio is too long").optional(),
  pronoun: z.enum(["he/him", "she/her"]).optional(),
});
