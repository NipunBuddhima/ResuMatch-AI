import { z } from "zod";

const feedbackItem = z
  .string()
  .trim()
  .min(1)
  .max(500);

const skill = z
  .string()
  .trim()
  .min(1)
  .max(100);

export const analysisFeedbackSchema = z
  .object({
    summary: z
      .string()
      .trim()
      .min(1)
      .max(2000),

    strengths: z
      .array(feedbackItem)
      .max(8),

    weaknesses: z
      .array(feedbackItem)
      .max(8),

    technicalSkills: z
      .array(skill)
      .max(60),

    softSkills: z
      .array(skill)
      .max(30),

    detectedSections: z
      .array(skill)
      .max(20),

    missingSections: z
      .array(skill)
      .max(20),

    suggestions: z
      .array(
        z.object({
          title: z
            .string()
            .trim()
            .min(1)
            .max(150),

          description: feedbackItem,

          priority: z.enum([
            "high",
            "medium",
            "low",
          ]),
        }).strict()
      )
      .max(10),
  })
  .strict();

export const createAnalysisSchema = z
  .object({
    consent: z.literal(true),

    synthetic: z.boolean().default(false),
  })
  .strict();

export type AnalysisFeedback = z.infer<
  typeof analysisFeedbackSchema
>;

const stringArraySchema = {
  type: "array",
  items: {
    type: "string",
  },
};

export const geminiResponseSchema = {
  type: "object",

  properties: {
    summary: {
      type: "string",
    },

    strengths: stringArraySchema,

    weaknesses: stringArraySchema,

    technicalSkills: stringArraySchema,

    softSkills: stringArraySchema,

    detectedSections: stringArraySchema,

    missingSections: stringArraySchema,

    suggestions: {
      type: "array",

      items: {
        type: "object",

        properties: {
          title: {
            type: "string",
          },

          description: {
            type: "string",
          },

          priority: {
            type: "string",
            enum: ["high", "medium", "low"],
          },
        },

        required: [
          "title",
          "description",
          "priority",
        ],
      },
    },
  },

  required: [
    "summary",
    "strengths",
    "weaknesses",
    "technicalSkills",
    "softSkills",
    "detectedSections",
    "missingSections",
    "suggestions",
  ],
};