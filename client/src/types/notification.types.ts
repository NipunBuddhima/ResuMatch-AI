export type NotificationType =
  | "resume_uploaded"
  | "analysis_completed"
  | "job_match_completed"
  | "resume_improvement_completed";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationQueryParams {
  page: number;
  limit: number;
  status: "all" | "unread";
}

export interface NotificationListResponse {
  items: NotificationItem[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NotificationPreferences {
  emailNotificationsEnabled: boolean;
}