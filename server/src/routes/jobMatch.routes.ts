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
} from "../middleware/rateLimiter.middleware.js";

const router = Router();

router.use(protect);

router.post(
  "/",
  requireVerifiedEmail,
  jobMatchLimiter,
  createMatch
);

router.get("/", getMatches);

router.get("/:id", getMatchById);

router.delete("/:id", deleteMatch);

export default router;