import api from "../api/axios";

import type {
  NotificationQueryParams,
  NotificationListResponse,
  NotificationPreferences,
} from "../types/notification.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const getNotifications = async (
  params: NotificationQueryParams
) => {
  const response = await api.get<
    ApiResponse<NotificationListResponse>
  >("/notifications", {
    params,
  });

  return response.data.data;
};

export const getUnreadCount = async () => {
  const response = await api.get<
    ApiResponse<{ count: number }>
  >("/notifications/unread-count");

  return response.data.data;
};

export const markNotificationRead = async (
  id: string
) => {
  const response = await api.patch<
    ApiResponse<{ id: string }>
  >(`/notifications/${id}/read`);

  return response.data.data;
};

export const markAllNotificationsRead =
  async () => {
    const response = await api.patch<
      ApiResponse<{
        updatedCount: number;
      }>
    >("/notifications/read-all");

    return response.data.data;
  };

export const deleteNotification = async (
  id: string
) => {
  const response = await api.delete<
    ApiResponse<{ id: string }>
  >(`/notifications/${id}`);

  return response.data.data;
};

export const getNotificationPreferences =
  async () => {
    const response = await api.get<
      ApiResponse<NotificationPreferences>
    >("/notifications/preferences");

    return response.data.data;
  };

export const updateNotificationPreferences =
  async (enabled: boolean) => {
    const response = await api.patch<
      ApiResponse<NotificationPreferences>
    >("/notifications/preferences", {
      emailNotificationsEnabled: enabled,
    });

    return response.data.data;
  };