import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Username can only contain lowercase letters, numbers, and underscores",
    ),
  email: z.email("Invalid email format"),
  password: z.string().min(1, "Password required"),
});

export const loginSchema = z.object({
  identifier: z.string().min(1, "Username/email cannot be empty"),
  password: z.string().min(1, "Password required"),
});
