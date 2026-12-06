import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  DashboardStats,
  Activity,
} from "../types/dashboard.types";

const dashboardService = {
  async getStats() {
    const response = await api.get<
      ApiResponse<DashboardStats>
    >("/dashboard/stats");

    return response.data.data;
  },

  async getActivity() {
    const response = await api.get<
      ApiResponse<Activity[]>
    >("/dashboard/activity");

    return response.data.data;
  },
};

export default dashboardService;