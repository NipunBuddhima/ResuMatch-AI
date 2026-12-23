import type { Request } from "express";
import { z } from "zod";

import { AppError } from "../utils/AppError.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

import * as notificationService from
  "../services/notification.service.js";

import {
  notificationsQuerySchema,
  notificationPreferencesSchema,
} from "../validators/notification.validator.js";

const getUserId = (req: Request) => {
  if (!req.user) {
    throw new AppError(
      "Unauthorized",
      401
    );
  }

  return req.user.id;
};

const getNotificationId = (
  req: Request
) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new AppError(
      "Invalid notification ID",
      400
    );
  }

  return id;
};

const validate = <T>(
  schema: z.ZodType<T>,
  value: unknown
): T => {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new AppError(
      result.error.issues[0]?.message ??
        "Invalid request",
      400
    );
  }

  return result.data;
};

export const getNotifications = asyncHandler(
  async (req, res) => {
    const query = validate(
      notificationsQuerySchema,
      req.query
    );

    const data =
      await notificationService.getNotifications(
        getUserId(req),
        query
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const getUnreadCount = asyncHandler(
  async (req, res) => {
    const data =
      await notificationService.getUnreadCount(
        getUserId(req)
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const markAsRead = asyncHandler(
  async (req, res) => {
    const data =
      await notificationService.markNotificationRead(
        getUserId(req),
        getNotificationId(req)
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const markAllAsRead = asyncHandler(
  async (req, res) => {
    const data =
      await notificationService.markAllNotificationsRead(
        getUserId(req)
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const deleteNotification = asyncHandler(
  async (req, res) => {
    const data =
      await notificationService.deleteNotification(
        getUserId(req),
        getNotificationId(req)
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const getPreferences = asyncHandler(
  async (req, res) => {
    const data =
      await notificationService.getNotificationPreferences(
        getUserId(req)
      );

    res.json({
      success: true,
      data,
    });
  }
);

export const updatePreferences = asyncHandler(
  async (req, res) => {
    const body = validate(
      notificationPreferencesSchema,
      req.body
    );

    const data =
      await notificationService.updateNotificationPreferences(
        getUserId(req),
        body.emailNotificationsEnabled
      );

    res.json({
      success: true,
      data,
    });
  }
);