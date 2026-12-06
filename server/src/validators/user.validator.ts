import { z } from "zod";

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(80),

    jobTitle: z.string().trim().max(100),

    location: z.string().trim().max(100),

    bio: z.string().trim().max(500),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8)
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 bytes"
      ),

    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 bytes"
      ),
  })
  .strict()
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must be different",
      path: ["newPassword"],
    }
  );

export type UpdateProfileData = z.infer<
  typeof updateProfileSchema
>;