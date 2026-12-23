import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "./useAuth";

import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../services/notification.service";

import type {
  NotificationQueryParams,
} from "../types/notification.types";

export const useNotifications = (
  params: NotificationQueryParams,
  enabled = true
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: [
      "notifications",
      user?.id,
      "list",
      params,
    ],

    queryFn: () =>
      getNotifications(params),

    enabled:
      Boolean(user?.id) && enabled,

    refetchInterval: 30_000,

    refetchIntervalInBackground: false,

    retry: false,
  });
};

export const useUnreadNotificationCount =
  () => {
    const { user } = useAuth();

    return useQuery({
      queryKey: [
        "notifications",
        user?.id,
        "unread-count",
      ],

      queryFn: getUnreadCount,

      enabled: Boolean(user?.id),

      refetchInterval: 30_000,

      refetchIntervalInBackground: false,

      retry: false,
    });
  };

export const useNotificationActions = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const invalidateNotifications = () =>
    queryClient.invalidateQueries({
      queryKey: [
        "notifications",
        user?.id,
      ],
    });

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: invalidateNotifications,
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidateNotifications,
  });

  const remove = useMutation({
    mutationFn: deleteNotification,
    onSuccess: invalidateNotifications,
  });

  return {
    markRead,
    markAllRead,
    remove,
  };
};