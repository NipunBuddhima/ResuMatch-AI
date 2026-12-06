import { Router } from "express";

import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/user.controller.js";

import {
  protect,
} from "../middleware/auth.middleware.js";

import {
  authLimiter,
} from "../middleware/rateLimiter.middleware.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const router = Router();

router.use(protect);

router.get(
  "/profile",
  asyncHandler(getProfile)
);

router.patch(
  "/profile",
  asyncHandler(updateProfile)
);

router.patch(
  "/change-password",
  authLimiter,
  asyncHandler(changePassword)
);

export default router;