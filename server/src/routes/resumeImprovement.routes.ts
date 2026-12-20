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
} from "../middleware/rateLimiter.middleware.js";

const router = Router();

router.use(protect);
router.use(requireVerifiedEmail);
router.use(resumeImprovementLimiter);

router.post(
  "/improve-summary",
  improveSummary
);

router.post(
  "/improve-bullet",
  improveBullet
);

router.post(
  "/improve-project",
  improveProject
);

router.post(
  "/keyword-suggestions",
  suggestKeywords
);

export default router;