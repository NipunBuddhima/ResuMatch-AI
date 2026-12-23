export interface AdminAIUsage {
  provider: string;
  model: string;
  count: number;
  totalTokens: number | null;
  reportsWithUsage: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalResumes: number;
  totalAnalyses: number;
  totalJobMatches: number;

  averageScore: number | null;

  aiUsage: AdminAIUsage[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AdminAnalysis {
  id: string;
  userId: string;
  resumeId: string;
  provider: string;
  model: string;
  overallScore: number | null;
  totalTokens: number | null;
  dataMode: string;
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  actorId: string;
  targetUserId: string;

  action:
    | "USER_SUSPENDED"
    | "USER_REACTIVATED";

  previousIsActive: boolean;
  nextIsActive: boolean;
  createdAt: string;
}

export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminPaginatedResponse<T> {
  items: T[];
  pagination: AdminPagination;
}

export interface AdminUsersParams {
  page: number;
  limit: number;
  search: string;

  status:
    | "all"
    | "active"
    | "suspended";
}

export interface UpdateUserStatusResult {
  id: string;
  isActive: boolean;
  changed: boolean;
}