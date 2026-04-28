import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(72, "Password is too long.")
  .regex(/\d/, "Password must contain at least one number.");

export const registerSchema = z.object({
  email: z.string().email().transform((value) => value.toLowerCase()),
  password: passwordSchema,
  nombre: z.string().min(2).max(150).optional(),
  usuario: z.string().min(3).max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email().transform((value) => value.toLowerCase()),
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
