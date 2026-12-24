import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

export const emailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many email requests. Try again later.",
  },
});

export const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Too many AI analysis requests. Please try again later.",
  },
});

export const jobMatchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many job matching requests. Please try again later.",
  },
});

export const resumeImprovementLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 8,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many resume improvement requests. Please try again later.",
  },
});

export const reportDownloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 20,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many report requests. Please try again later.",
  },
});

// Global API limiter - per IP address
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 600,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message:
      "Too many requests. Please try again later.",
  },
});

// Shared limiter for expensive AI operations
export const aiUserRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 15,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) =>
    `user:${req.user?.id ?? "missing-auth"}`,

  message: {
    success: false,
    message:
      "AI request limit reached. Please try again later.",
  },
});

// Resume upload limiter
export const uploadUserRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) =>
    `user:${req.user?.id ?? "missing-auth"}`,

  message: {
    success: false,
    message:
      "Upload limit reached. Please try again later.",
  },
});