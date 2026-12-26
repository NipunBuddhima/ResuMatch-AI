import { env } from "./env.js";
import { AppError } from "../utils/AppError.js";

const clientUrl = new URL(env.CLIENT_URL);

if (
  !["http:", "https:"].includes(clientUrl.protocol) ||
  clientUrl.username ||
  clientUrl.password ||
  clientUrl.pathname !== "/" ||
  clientUrl.search ||
  clientUrl.hash
) {
  throw new Error(
    "CLIENT_URL must be a valid frontend origin",
  );
}

export const clientOrigin = clientUrl.origin;

export const isProduction =
  env.NODE_ENV === "production";

export const validateProductionConfig = () => {
  if (!isProduction) {
    return;
  }

  // HTTPS validation
  if (clientUrl.protocol !== "https:") {
    throw new Error(
      "Production CLIENT_URL must use HTTPS",
    );
  }

  // JWT secret validation
  if (
    Buffer.byteLength(env.JWT_SECRET, "utf8") < 32
  ) {
    throw new Error(
      "Production JWT_SECRET must be at least 32 bytes",
    );
  }

  // Prevent fixture recording in production
  if (env.RECORD_DEMO_FIXTURES) {
    throw new Error(
      "Demo fixture recording is not allowed in production.",
    );
  }

  // AI data mode validation
  if (env.PUBLIC_DEMO_MODE) {
    if (env.AI_DATA_MODE !== "synthetic") {
      throw new Error(
        "Public demo mode requires AI_DATA_MODE=synthetic.",
      );
    }

    if (env.GEMINI_API_KEY?.trim()) {
      throw new Error(
        "GEMINI_API_KEY must not be configured in public demo mode.",
      );
    }
  } else {
    // Free live AI is allowed only for an explicitly selected test account.
    if (
      env.AI_DATA_MODE === "synthetic" &&
      !env.LIVE_SYNTHETIC_TEST_USER_ID
    ) {
      throw new Error(
        "LIVE_SYNTHETIC_TEST_USER_ID is required for live synthetic production testing.",
      );
    }

    if (!env.GEMINI_API_KEY?.trim()) {
      throw new Error(
        "GEMINI_API_KEY is required for live production AI.",
      );
    }
  }

  // Email provider validation
  const emailConfigured =
    env.EMAIL_PROVIDER === "brevo"
      ? Boolean(
          env.BREVO_API_KEY?.trim() &&
          env.EMAIL_FROM,
        )
      : Boolean(
          env.SMTP_HOST &&
          env.SMTP_USER &&
          env.SMTP_PASS &&
          env.EMAIL_FROM,
        );

  if (!emailConfigured) {
    throw new Error(
      "Production email configuration is incomplete.",
    );
  }
};

// Shared gate for all AI-generating service methods.
// The userId must come from the authenticated account, not request body data.
export const assertAiDataMode = (
  userId: string,
  synthetic: boolean,
): void => {
  if (env.AI_DATA_MODE !== "synthetic") {
    return;
  }

  // Keep local synthetic development and fixture replay available.
  // Live synthetic production is private to the configured test account.
  if (isProduction && !env.PUBLIC_DEMO_MODE) {
    const allowedId = env.LIVE_SYNTHETIC_TEST_USER_ID;

    if (!allowedId || userId.toLowerCase() !== allowedId) {
      throw new AppError(
        "Live AI testing is restricted to the authorized test account.",
        403,
      );
    }
  }

  // Do not submit real, personal or confidential information to the free API.
  if (synthetic !== true) {
    throw new AppError(
      "Only fictional content without personal or confidential information is allowed in synthetic mode.",
      400,
    );
  }
};
