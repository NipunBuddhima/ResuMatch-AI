import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import {
  authLimiter,
  emailLimiter,
} from "../middleware/rateLimiter.middleware.js";

import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post(
  "/register",
  emailLimiter,
  asyncHandler(register)
);

router.post(
  "/login",
  authLimiter,
  asyncHandler(login)
);

router.post(
  "/refresh",
  asyncHandler(refresh)
);

router.post(
  "/logout",
  asyncHandler(logout)
);

router.get(
  "/me",
  protect,
  asyncHandler(getMe)
);

router.post(
  "/verify-email",
  authLimiter,
  asyncHandler(verifyEmail)
);

router.post(
  "/resend-verification",
  emailLimiter,
  asyncHandler(resendVerification)
);

router.post(
  "/forgot-password",
  emailLimiter,
  asyncHandler(forgotPassword)
);

router.post(
  "/reset-password",
  authLimiter,
  asyncHandler(resetPassword)
);

export default router;