import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const adminRegisterSchema = registerSchema.extend({
  inviteCode: z.string().min(1, "Admin access code is required"),
});

export const createAdminAccountSchema = registerSchema;

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type AdminRegisterInput = z.infer<typeof adminRegisterSchema>;
export type CreateAdminAccountInput = z.infer<typeof createAdminAccountSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
