import { Router } from "express";

import {
  protect,
  requireVerifiedEmail,
} from "../middleware/auth.middleware.js";

import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getPreferences,
  updatePreferences,
} from "../controllers/notification.controller.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

router.use(
  protect,
  requireVerifiedEmail
);

router.get("/", getNotifications);

router.get(
  "/unread-count",
  getUnreadCount
);

router.get(
  "/preferences",
  getPreferences
);

router.patch(
  "/preferences",
  updatePreferences
);

router.patch(
  "/read-all",
  markAllAsRead
);

router.patch(
  "/:id/read",
  markAsRead
);

router.delete(
  "/:id",
  deleteNotification
);

export default router;