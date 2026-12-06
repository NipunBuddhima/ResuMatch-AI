import { Router } from "express";

import {
  getStats,
  getRecentActivity,
} from "../controllers/dashboard.controller.js";

import {
  protect,
} from "../middleware/auth.middleware.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.get(
  "/stats",
  asyncHandler(getStats)
);

router.get(
  "/activity",
  asyncHandler(getRecentActivity)
);

export default router;