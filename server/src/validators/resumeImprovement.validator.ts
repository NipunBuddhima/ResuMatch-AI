import { z } from "zod";

export const rewriteRequestSchema = z.object({
  text: z.string()
    .trim()
    .min(10, "Enter at least 10 characters")
    .max(4000),

  targetRole: z.string()
    .trim()
    .max(100)
    .default(""),

  consent: z.literal(true),

  synthetic: z.boolean().default(false),
}).strict();

export const keywordRequestSchema = z.object({
  text: z.string()
    .trim()
    .min(10, "Enter your existing skills or experience")
    .max(4000),

  jobDescription: z.string()
    .trim()
    .min(50, "Enter a detailed job description")
    .max(12000),

  consent: z.literal(true),

  synthetic: z.boolean().default(false),
}).strict();

export const rewriteOutputSchema = z.object({
  rewrittenText: z.string()
    .trim()
    .min(10)
    .max(6000),

  sourceEvidence: z.array(
    z.string().trim().min(1).max(500)
  ).min(1).max(10),

  improvementTips: z.array(
    z.string().trim().min(1).max(300)
  ).max(6),

  followUpQuestions: z.array(
    z.string().trim().min(1).max(300)
  ).max(5),
}).strict();

export type RewriteInput = z.infer<
  typeof rewriteRequestSchema
>;

export type KeywordInput = z.infer<
  typeof keywordRequestSchema
>;