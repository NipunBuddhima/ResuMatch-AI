import { Router } from "express";

import {
  analyzeResume,
  getAnalysisByResume,
  getAnalysisById,
} from "../controllers/analysis.controller.js";

import {
  protect,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  analysisLimiter,
  aiUserRateLimiter,
} from "../middleware/rateLimiter.middleware.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

// Protected and verified users only
router.use(protect);

router.use(requireVerifiedEmail);

// Generate AI analysis
router.post(
  "/resume/:resumeId",
  analysisLimiter,
  aiUserRateLimiter,
  asyncHandler(analyzeResume)
);

// Retrieve analysis by resume
router.get(
  "/resume/:resumeId",
  asyncHandler(getAnalysisByResume)
);

// Retrieve analysis by ID
router.get(
  "/:id",
  asyncHandler(getAnalysisById)
);

export default router;