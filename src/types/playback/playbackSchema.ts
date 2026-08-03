import z from "zod";

export const playSchema = z.object({
  positionMs: z.number().nonnegative().optional(),
});

export const pauseSchema = z.object({
  positionMs: z.number().nonnegative().optional(),
});

export const transferSchema = z.object({
  targetDeviceId: z.string().min(1).optional(),
});

export const heartbeatSchema = z.object({
  positionMs: z.number().nonnegative(),
});
