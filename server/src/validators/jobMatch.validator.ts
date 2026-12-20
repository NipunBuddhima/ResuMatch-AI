import { z } from "zod";

export const createJobMatchSchema = z.object({
  resumeId: z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid resume ID"
  ),

  jobTitle: z.string()
    .trim()
    .min(2, "Job title is required")
    .max(100),

  jobDescription: z.string()
    .trim()
    .min(50, "Enter a detailed job description")
    .max(12000),

  consent: z.literal(true),

  synthetic: z.boolean().default(false),
}).strict();

export const jobMatchListSchema = z.object({
  page: z.coerce.number()
    .int()
    .min(1)
    .max(10000)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(50)
    .default(10),
});

export type CreateJobMatchInput = z.infer<
  typeof createJobMatchSchema
>;