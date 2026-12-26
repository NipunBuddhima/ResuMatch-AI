import { GoogleGenAI } from "@google/genai";

import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

import {
  executeGeminiWithFallback,
  mapGeminiError,
} from "../../utils/geminiRetry.js";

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

    try {
      // Centralized retry and fallback.

      const { response, model } =
        await executeGeminiWithFallback(
          (selectedModel, abortSignal) =>
            ai.models.generateContent({
              model: selectedModel,

              contents:
                buildResumeAnalysisPrompt(
                  resumeText
                ),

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

                // Avoid duplicate SDK retries.

                httpOptions: {
                  retryOptions: {
                    attempts: 1,
                  },
                },
              },
            }),

          {
            totalTimeoutMs:
              AI_REQUEST_TIMEOUT,
          }
        );

      // =====================================
      // Validate AI response
      // =====================================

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
        "[Gemini] Analysis completed",
        {
          model:
            response.modelVersion ??
            model,
        }
      );

      return {
        provider: "gemini",

        model:
          response.modelVersion ??
          model,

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
      throw mapGeminiError(
        error,
        "AI analysis is temporarily unavailable."
      );
    }
  }
}

export default new GeminiProvider();