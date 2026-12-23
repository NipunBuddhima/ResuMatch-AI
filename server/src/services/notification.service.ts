import mongoose, {
  Types,
  type QueryFilter,
} from "mongoose";

import User from "../models/User.js";

import Notification, {
  type INotification,
  type NotificationType,
} from "../models/Notification.js";

import { AppError } from "../utils/AppError.js";

import {
  sendNotificationEmail,
} from "./email.service.js";

const notificationTemplates: Record<
  NotificationType,
  {
    title: string;
    message: string;
    link: string;
  }
> = {
  resume_uploaded: {
    title: "Resume uploaded",
    message:
      "Your resume was uploaded successfully.",
    link: "/dashboard/resumes",
  },

  analysis_completed: {
    title: "AI analysis completed",
    message:
      "Your resume analysis and ATS score are ready.",
    link: "/dashboard/history",
  },

  job_match_completed: {
    title: "Job match report ready",
    message:
      "Your job matching results are available.",
    link: "/dashboard/job-matching",
  },

 resume_improvement_completed: {
  title: "Resume improvement completed",
  message:
    "Your resume improvement request completed successfully.",
  link: "/dashboard/resume-improvement",
},
};

interface NotifyUserInput {
  userId: string | Types.ObjectId;
  resourceId: string | Types.ObjectId;
  type: NotificationType;
  version?: string;
}

interface NotificationsQuery {
  page: number;
  limit: number;
  status: "all" | "unread";
}

const toNotificationResponse = (
  notification: INotification
) => ({
  id: notification._id.toString(),
  type: notification.type,
  title: notification.title,
  message: notification.message,
  link: notification.link,
  readAt: notification.readAt,
  createdAt: notification.createdAt,
});

const isDuplicateKey = (
  error: unknown
): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000;

const validateId = (id: string) => {
  if (
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw new AppError(
      "Invalid notification ID",
      400
    );
  }

  return new Types.ObjectId(id);
};

// Create notification for a completed event
export const notifyUser = async (
  input: NotifyUserInput
): Promise<void> => {
  try {
    const user = await User.findById(
      input.userId
    ).select(
      "email isEmailVerified isActive emailNotificationsEnabled"
    );

    if (
      !user ||
      user.isActive === false
    ) {
      return;
    }

    const template =
      notificationTemplates[input.type];

    const eventKey = [
      input.type,
      input.resourceId.toString(),
      input.version ?? "initial",
    ].join(":");

    try {
      await Notification.create({
        userId: user._id,
        type: input.type,
        title: template.title,
        message: template.message,
        link: template.link,
        eventKey,
      });
    } catch (error) {
      if (isDuplicateKey(error)) {
        return;
      }

      throw error;
    }

    // Send optional activity email
    if (
      user.isEmailVerified &&
      user.emailNotificationsEnabled === true
    ) {
      try {
        await sendNotificationEmail(
          user.email,
          template.title,
          template.message
        );
      } catch {
        console.warn(
          "[Notifications] Email delivery failed"
        );
      }
    }
  } catch {
    console.warn(
      "[Notifications] Unable to create notification"
    );
  }
};

// Get user's notifications
export const getNotifications = async (
  userId: string,
  query: NotificationsQuery
) => {
  const { page, limit, status } = query;

  const filter: QueryFilter<INotification> = {
    userId: new Types.ObjectId(userId),
  };

  if (status === "unread") {
    filter.readAt = null;
  }

  const [notifications, total] =
    await Promise.all([
      Notification.find(filter)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<INotification[]>(),

      Notification.countDocuments(filter),
    ]);

  return {
    items: notifications.map(
      toNotificationResponse
    ),

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get unread count
export const getUnreadCount = async (
  userId: string
) => {
  const count =
    await Notification.countDocuments({
      userId: new Types.ObjectId(userId),
      readAt: null,
    });

  return { count };
};

// Mark one notification as read
export const markNotificationRead = async (
  userId: string,
  notificationId: string
) => {
  const id = validateId(notificationId);

  const filter = {
    _id: id,
    userId: new Types.ObjectId(userId),
  };

  const result = await Notification.updateOne(
    {
      ...filter,
      readAt: null,
    },
    {
      $set: {
        readAt: new Date(),
      },
    }
  );

  if (result.matchedCount === 0) {
    const exists =
      await Notification.exists(filter);

    if (!exists) {
      throw new AppError(
        "Notification not found",
        404
      );
    }
  }

  return {
    id: notificationId,
  };
};

// Mark all notifications as read
export const markAllNotificationsRead =
  async (userId: string) => {
    const result =
      await Notification.updateMany(
        {
          userId: new Types.ObjectId(userId),
          readAt: null,
        },
        {
          $set: {
            readAt: new Date(),
          },
        }
      );

    return {
      updatedCount: result.modifiedCount,
    };
  };

// Delete one notification
export const deleteNotification = async (
  userId: string,
  notificationId: string
) => {
  const result =
    await Notification.deleteOne({
      _id: validateId(notificationId),
      userId: new Types.ObjectId(userId),
    });

  if (result.deletedCount === 0) {
    throw new AppError(
      "Notification not found",
      404
    );
  }

  return {
    id: notificationId,
  };
};

// Read email preference
export const getNotificationPreferences =
  async (userId: string) => {
    const user = await User.findById(
      userId
    ).select("emailNotificationsEnabled");

    if (!user) {
      throw new AppError(
        "User not found",
        404
      );
    }

    return {
      emailNotificationsEnabled:
        user.emailNotificationsEnabled === true,
    };
  };

// Update email preference
export const updateNotificationPreferences =
  async (
    userId: string,
    enabled: boolean
  ) => {
    const result = await User.updateOne(
      {
        _id: userId,
      },
      {
        $set: {
          emailNotificationsEnabled: enabled,
        },
      }
    );

    if (result.matchedCount === 0) {
      throw new AppError(
        "User not found",
        404
      );
    }

    return {
      emailNotificationsEnabled: enabled,
    };
  };