import api from "../api/axios";

import type {
  AdminDashboardStats,
  AdminUser,
  AdminAnalysis,
  AdminAuditLog,
  AdminPaginatedResponse,
  AdminUsersParams,
  UpdateUserStatusResult,
} from "../types/admin.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const getAdminDashboard = async () => {
  const response = await api.get<
    ApiResponse<AdminDashboardStats>
  >("/admin/dashboard");

  return response.data.data;
};

export const getAdminUsers = async (
  params: AdminUsersParams
) => {
  const response = await api.get<
    ApiResponse<
      AdminPaginatedResponse<AdminUser>
    >
  >("/admin/users", {
    params,
  });

  return response.data.data;
};

export const updateAdminUserStatus = async (
  userId: string,
  isActive: boolean
) => {
  const response = await api.put<
    ApiResponse<UpdateUserStatusResult>
  >(`/admin/users/${userId}/status`, {
    isActive,
  });

  return response.data.data;
};

export const getAdminAnalyses = async (
  page: number,
  limit = 10
) => {
  const response = await api.get<
    ApiResponse<
      AdminPaginatedResponse<AdminAnalysis>
    >
  >("/admin/analyses", {
    params: {
      page,
      limit,
    },
  });

  return response.data.data;
};

export const getAdminAuditLogs = async (
  page: number,
  limit = 10
) => {
  const response = await api.get<
    ApiResponse<
      AdminPaginatedResponse<AdminAuditLog>
    >
  >("/admin/audit-logs", {
    params: {
      page,
      limit,
    },
  });

  return response.data.data;
};