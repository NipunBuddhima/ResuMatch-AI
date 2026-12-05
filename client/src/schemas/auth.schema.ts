import { z } from "zod";

const email = z
  .string()
  .trim()
  .email("Please enter a valid email address");

const password = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    (value) =>
      new TextEncoder().encode(value).length <= 72,
    "Password must not exceed 72 bytes"
  );

export const loginSchema = z.object({
  email,
  password,
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your full name")
      .max(80),

    email,
    password,

    confirmPassword: z.string(),
  })
  .refine(
    (data) =>
      data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export type LoginFormData =
  z.infer<typeof loginSchema>;

export type RegisterFormData =
  z.infer<typeof registerSchema>;