import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  CLIENT_URL: z.string().url(),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  EMAIL_FROM: z.string().optional(),

  GEMINI_API_KEY: z.string().optional(),

GEMINI_MODEL: z
  .string()
  .min(1)
  .default("gemini-3.8-flash"),

  GEMINI_FALLBACK_MODEL: z.string()
  .trim()
  .min(1)
  .optional(),

AI_DATA_MODE: z
  .enum(["synthetic", "paid"])
  .default("synthetic"),


  LIVE_SYNTHETIC_TEST_USER_ID: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[0-9a-f]{24}$/, "Must be a MongoDB user ObjectId")
    .optional(),

  PUBLIC_DEMO_MODE: z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true"),

RECORD_DEMO_FIXTURES: z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true"),

EMAIL_PROVIDER: z
  .enum(["smtp", "brevo"])
  .default("smtp"),

BREVO_API_KEY: z.string().optional(),
});

export const env = envSchema.parse(process.env);

if (env.NODE_ENV === "production") {
  if (env.EMAIL_PROVIDER === "brevo") {
    if (
      !env.BREVO_API_KEY?.trim() ||
      !env.EMAIL_FROM?.trim()
    ) {
      throw new Error(
        "Production Brevo configuration is missing",
      );
    }
  } else {
    if (
      !env.SMTP_HOST ||
      !env.SMTP_PORT ||
      !env.SMTP_USER ||
      !env.SMTP_PASS ||
      !env.EMAIL_FROM
    ) {
      throw new Error(
        "Production SMTP configuration is missing",
      );
    }
  }
}