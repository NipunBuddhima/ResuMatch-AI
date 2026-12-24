import { Router } from "express";

import {
  createMatch,
  getMatches,
  getMatchById,
  deleteMatch,
} from "../controllers/jobMatch.controller.js";

import {
  protect,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  jobMatchLimiter,
  aiUserRateLimiter,
} from "../middleware/rateLimiter.middleware.js";

const router = Router();

// Authentication
router.use(protect);

// Generate job match
router.post(
  "/",
  requireVerifiedEmail,
  jobMatchLimiter,
  aiUserRateLimiter,
  createMatch
);

// Get all job matches
router.get(
  "/",
  getMatches
);

// Get job match by ID
router.get(
  "/:id",
  getMatchById
);

// Delete job match
router.delete(
  "/:id",
  deleteMatch
);

export default router;