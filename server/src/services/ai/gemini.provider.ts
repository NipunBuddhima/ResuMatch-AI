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

    const abortSignal = AbortSignal.timeout(
      AI_REQUEST_TIMEOUT
    );

    try {
      const response =
        await ai.models.generateContent({
          model: env.GEMINI_MODEL,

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

      return {
        provider: "gemini",

        model:
          response.modelVersion ??
          env.GEMINI_MODEL,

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
    } catch (error) {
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

      // Never log raw resume text or provider responses.
      console.error(
        "Gemini request failed",
        { status }
      );

      if (status === 429) {
        throw new AppError(
          "AI usage limit reached. Please try again later.",
          429
        );
      }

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

      throw new AppError(
        "AI analysis is temporarily unavailable",
        502
      );
    }
  }
}

export default new GeminiProvider();