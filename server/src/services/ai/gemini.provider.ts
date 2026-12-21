import { GoogleGenAI } from "@google/genai";

import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

import {
  AI_REQUEST_TIMEOUT,
  MAX_AI_OUTPUT_TOKENS,
} from "../../constants/analysis.constants.js";

import {
  analysisFeedbackSchema,
  geminiResponseSchema,
} from "../../validators/analysis.validator.js";

import {
  RESUME_ANALYSIS_SYSTEM_PROMPT,
  buildResumeAnalysisPrompt,
} from "../../prompts/resume-analysis.prompt.js";

import type {
  AIProvider,
  AIAnalysisResult,
} from "./ai-provider.js";

class GeminiProvider implements AIProvider {

  async analyzeResume(
    resumeText: string
  ): Promise<AIAnalysisResult> {

    if (!env.GEMINI_API_KEY) {
      throw new AppError(
        "AI service is not configured",
        503
      );
    }

    const ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
    });

    // Primary and fallback model configuration
    const models = Array.from(
      new Set(
        [
          env.GEMINI_MODEL,
          env.GEMINI_FALLBACK_MODEL,
        ].filter(
          (model): model is string =>
            typeof model === "string" &&
            model.trim().length > 0
        )
      )
    );

    // Shared timeout for the entire operation
    const abortSignal = AbortSignal.timeout(
      AI_REQUEST_TIMEOUT
    );

    for (const [index, model] of models.entries()) {

      if (abortSignal.aborted) {
        throw new AppError(
          "AI analysis timed out. Please try again.",
          504
        );
      }

      try {

        console.log(
          `[Gemini] Using model: ${model}`
        );

        const response =
          await ai.models.generateContent({
            model,

            contents:
              buildResumeAnalysisPrompt(resumeText),

            config: {
              systemInstruction:
                RESUME_ANALYSIS_SYSTEM_PROMPT,

              responseMimeType:
                "application/json",

              responseJsonSchema:
                geminiResponseSchema,

              maxOutputTokens:
                MAX_AI_OUTPUT_TOKENS,

              abortSignal,

              httpOptions: {
                retryOptions: {
                  attempts: 1,
                },
              },
            },
          });

        if (!response.text) {
          throw new AppError(
            "AI returned an empty response",
            502
          );
        }

        let parsedResponse: unknown;

        try {
          parsedResponse = JSON.parse(
            response.text
          );

        } catch {
          throw new AppError(
            "AI returned invalid JSON",
            502
          );
        }

        const validation =
          analysisFeedbackSchema.safeParse(
            parsedResponse
          );

        if (!validation.success) {
          throw new AppError(
            "AI response validation failed",
            502
          );
        }

        console.log(
          `[Gemini] Analysis completed using: ${model}`
        );

        return {
          provider: "gemini",

          model:
            response.modelVersion ?? model,

          feedback: validation.data,

          usage: {
            inputTokens:
              response.usageMetadata
                ?.promptTokenCount ?? null,

            outputTokens:
              response.usageMetadata
                ?.candidatesTokenCount ?? null,

            totalTokens:
              response.usageMetadata
                ?.totalTokenCount ?? null,
          },
        };

      } catch (error: unknown) {

        if (error instanceof AppError) {
          throw error;
        }

        if (abortSignal.aborted) {
          throw new AppError(
            "AI analysis timed out. Please try again.",
            504
          );
        }

        const status =
          typeof error === "object" &&
          error !== null &&
          "status" in error
            ? Number(error.status)
            : undefined;

        console.error(
          "[Gemini] Request failed",
          {
            model,
            status,
          }
        );

        const hasFallback =
          index < models.length - 1;

        // Switch models only for service overload
        if (status === 503 && hasFallback) {

          console.warn(
            `[Gemini] ${model} is unavailable. ` +
            `Switching to ${models[index + 1]}.`
          );

          continue;
        }

        // Provider quota exceeded
        if (status === 429) {
          throw new AppError(
            "AI usage limit reached. Please try again later.",
            429
          );
        }

        // Provider configuration errors
        if (
          status === 401 ||
          status === 403 ||
          status === 404
        ) {
          throw new AppError(
            "AI provider configuration is unavailable",
            503
          );
        }

        // All available models are busy
        if (status === 503) {
          throw new AppError(
            "AI service is temporarily busy. Please try again in a few minutes.",
            503
          );
        }

        throw new AppError(
          "AI analysis is temporarily unavailable",
          502
        );
      }
    }

    throw new AppError(
      "No available AI model",
      503
    );
  }
}

export default new GeminiProvider();