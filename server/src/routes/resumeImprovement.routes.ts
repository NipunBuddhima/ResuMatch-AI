import { Router } from "express";

import {
  improveSummary,
  improveBullet,
  improveProject,
  suggestKeywords,
} from "../controllers/resumeImprovement.controller.js";

import {
  protect,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  resumeImprovementLimiter,
  aiUserRateLimiter,
} from "../middleware/rateLimiter.middleware.js";

const router = Router();

// Authentication
router.use(protect);

router.use(requireVerifiedEmail);

// Improve professional summary
router.post(
  "/improve-summary",
  resumeImprovementLimiter,
  aiUserRateLimiter,
  improveSummary
);

// Improve experience bullet
router.post(
  "/improve-bullet",
  resumeImprovementLimiter,
  aiUserRateLimiter,
  improveBullet
);

// Improve project description
router.post(
  "/improve-project",
  resumeImprovementLimiter,
  aiUserRateLimiter,
  improveProject
);

// Generate keyword suggestions
router.post(
  "/keyword-suggestions",
  resumeImprovementLimiter,
  aiUserRateLimiter,
  suggestKeywords
);

export default router;