import { z } from "zod";

export const resumeQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(10000)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(24)
    .default(6),

  search: z
    .string()
    .trim()
    .max(100)
    .default(""),

  sort: z
    .enum([
      "newest",
      "oldest",
      "name_asc",
      "name_desc",
      "size_desc",
    ])
    .default("newest"),

  pages: z
    .enum(["all", "single", "multiple"])
    .default("all"),
});

export const renameResumeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(5, "Please enter a valid file name")
      .max(255)
      .refine(
        (value) =>
          /\.pdf$/i.test(value) &&
          !/[<>:"/\\|?*\u0000-\u001f\u007f]/.test(value),
        "Use a valid file name ending with .pdf"
      ),
  })
  .strict();

export type ResumeQuery = z.infer<
  typeof resumeQuerySchema
>;