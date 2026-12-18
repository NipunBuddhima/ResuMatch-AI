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
} from "../middleware/rateLimiter.middleware.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.use(requireVerifiedEmail);

router.post(
  "/resume/:resumeId",
  analysisLimiter,
  asyncHandler(analyzeResume)
);

router.get(
  "/resume/:resumeId",
  asyncHandler(getAnalysisByResume)
);

router.get(
  "/:id",
  asyncHandler(getAnalysisById)
);

export default router;