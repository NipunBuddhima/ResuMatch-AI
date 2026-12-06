import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80),

  jobTitle: z
    .string()
    .trim()
    .max(100),

  location: z
    .string()
    .trim()
    .max(100),

  bio: z
    .string()
    .trim()
    .max(500, "Bio must not exceed 500 characters"),
});

const password = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    (value) =>
      new TextEncoder().encode(value).length <= 72,
    "Password must not exceed 72 bytes"
  );

export const changePasswordSchema = z
  .object({
    currentPassword: password,
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine(
    (data) =>
      data.newPassword !== data.currentPassword,
    {
      message: "New password must be different",
      path: ["newPassword"],
    }
  )
  .refine(
    (data) =>
      data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export type ProfileFormData = z.infer<
  typeof profileSchema
>;

export type ChangePasswordFormData = z.infer<
  typeof changePasswordSchema
>;