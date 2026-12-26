import { env } from "../config/env.js";
import { AppError } from "./AppError.js";

const modelCooldowns = new Map<string, number>();

const MAX_ATTEMPTS = 2;
const COOLDOWN_MS = 60_000;
const DEFAULT_TIMEOUT_MS = 60_000;

type RetryOptions = {
  totalTimeoutMs?: number;
  attemptTimeoutMs?: number;
};

const delay = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

export function getGeminiErrorStatus(
  error: unknown
): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error
  ) {
    const status = Number(error.status);

    return Number.isFinite(status)
      ? status
      : undefined;
  }

  return undefined;
}

function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    ["TimeoutError", "AbortError"].includes(
      error.name
    )
  );
}

function isTemporaryError(error: unknown): boolean {
  const status = getGeminiErrorStatus(error);

  return (
    [408, 500, 502, 503, 504].includes(
      status ?? 0
    ) ||
    isTimeoutError(error)
  );
}

// =========================================
// CENTRALIZED ERROR HANDLING
// =========================================

export function mapGeminiError(
  error: unknown,
  fallbackMessage = "AI service is temporarily unavailable."
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const status = getGeminiErrorStatus(error);

  if (
    isTimeoutError(error) ||
    status === 408 ||
    status === 504
  ) {
    return new AppError(
      "AI request timed out. Please try again.",
      504
    );
  }

  if (status === 429) {
    return new AppError(
      "AI usage limit reached. Please try again later.",
      429
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    status === 404
  ) {
    return new AppError(
      "AI provider configuration is unavailable.",
      503
    );
  }

  if (status === 503) {
    return new AppError(
      "All available AI models are temporarily busy. Please try again later.",
      503
    );
  }

  return new AppError(
    fallbackMessage,
    502
  );
}

// =========================================
// RETRY AND MODEL FALLBACK
// =========================================

export async function executeGeminiWithFallback<T>(
  operation: (
    model: string,
    signal: AbortSignal
  ) => Promise<T>,

  options: RetryOptions = {}
): Promise<{
  response: T;
  model: string;
}> {
  // Never call live Gemini inside public demo mode.

  if (env.PUBLIC_DEMO_MODE) {
    throw new AppError(
      "Live AI is disabled in public demo mode.",
      503
    );
  }

  const totalTimeoutMs =
    options.totalTimeoutMs ??
    DEFAULT_TIMEOUT_MS;

  const attemptTimeoutMs =
    options.attemptTimeoutMs ??
    Math.max(
      1000,
      Math.floor(totalTimeoutMs / 3)
    );

  const models = [
    ...new Set(
      [
        env.GEMINI_MODEL,
        env.GEMINI_FALLBACK_MODEL,
      ]
        .filter(
          (model): model is string =>
            typeof model === "string" &&
            model.trim().length > 0
        )
        .map((model) => model.trim())
    ),
  ];

  if (models.length === 0) {
    throw new AppError(
      "No AI models are configured.",
      503
    );
  }

  // Skip models that recently failed.

  const availableModels = models.filter(
    (model) =>
      (modelCooldowns.get(model) ?? 0) <=
      Date.now()
  );

  if (availableModels.length === 0) {
    throw new AppError(
      "AI models are temporarily unavailable. Please try again in a minute.",
      503
    );
  }

  const deadline =
    Date.now() + totalTimeoutMs;

  let lastError: unknown;

  for (const model of availableModels) {
    for (
      let attempt = 1;
      attempt <= MAX_ATTEMPTS;
      attempt++
    ) {
      const remaining =
        deadline - Date.now();

      if (remaining <= 0) {
        throw new AppError(
          "AI request timed out.",
          504
        );
      }

      const signal = AbortSignal.timeout(
        Math.min(
          attemptTimeoutMs,
          remaining
        )
      );

      try {
        console.log("[Gemini] Request started", {
          model,
          attempt,
        });

        const response = await operation(
          model,
          signal
        );

        modelCooldowns.delete(model);

        console.log("[Gemini] Request successful", {
          model,
          attempt,
        });

        return {
          response,
          model,
        };

      } catch (error: unknown) {
        const effectiveError =
          signal.aborted
            ? signal.reason
            : error;

        lastError = effectiveError;

        const status =
          getGeminiErrorStatus(
            effectiveError
          );

        console.warn("[Gemini] Request failed", {
          model,
          attempt,
          status,
        });

        // Quota exceeded or model unavailable.

        if (status === 429 || status === 404) {
          modelCooldowns.set(
            model,
            Date.now() + COOLDOWN_MS
          );

          break;
        }

        // Do not retry invalid authentication
        // or invalid request configurations.

        if (!isTemporaryError(effectiveError)) {
          throw effectiveError;
        }

        if (attempt === MAX_ATTEMPTS) {
          modelCooldowns.set(
            model,
            Date.now() + COOLDOWN_MS
          );

          console.warn(
            "[Gemini] Model placed in cooldown",
            { model }
          );

          break;
        }

        // Exponential backoff with jitter.

        const waitTime =
          1000 * Math.pow(2, attempt - 1) +
          Math.floor(Math.random() * 500);

        if (
          Date.now() + waitTime >= deadline
        ) {
          throw new AppError(
            "AI request timed out.",
            504
          );
        }

        await delay(waitTime);
      }
    }
  }

  if (lastError !== undefined) {
    throw lastError;
  }

  throw new AppError(
    "All configured AI models are unavailable.",
    503
  );
}