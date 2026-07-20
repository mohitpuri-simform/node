import z from "zod";

export const otpSchema = z.object({
  otp: z
    .number()
    .int()
    .refine((data) => String(data).length === 6, {
      message: "Number must be exactly 6 digits long",
    }),
});
