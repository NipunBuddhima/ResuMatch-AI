import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  protect,
  authorize,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  getDashboard,
  getUsers,
  updateUserStatus,
  getAnalyses,
  getAuditLogs,
} from "../controllers/admin.controller.js";

const router = Router();

const adminMutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many admin requests",
  },
});

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

router.use(
  protect,
  authorize("admin"),
  requireVerifiedEmail
);

router.get(
  "/dashboard",
  getDashboard
);

router.get(
  "/users",
  getUsers
);

router.put(
  "/users/:id/status",
  adminMutationLimiter,
  updateUserStatus
);

router.get(
  "/analyses",
  getAnalyses
);

router.get(
  "/audit-logs",
  getAuditLogs
);

export default router;