import api from "../api/axios";

import type { ApiResponse } from "../types/auth.types";

import type {
  CreateJobMatchRequest,
  JobMatch,
  JobMatchListResponse,
} from "../types/jobMatch.types";

export const createJobMatch = async (
  payload: CreateJobMatchRequest
): Promise<JobMatch> => {
  const response = await api.post<ApiResponse<JobMatch>>(
    "/job-matches",
    payload,
     {
    timeout: 90000,
  }
  );

  return response.data.data;
};

export const getJobMatches = async (
  page = 1,
  limit = 10
): Promise<JobMatchListResponse> => {
  const response = await api.get<
    ApiResponse<JobMatchListResponse>
  >("/job-matches", {
    params: {
      page,
      limit,
    },
  });

  return response.data.data;
};

export const getJobMatchById = async (
  id: string
): Promise<JobMatch> => {
  const response = await api.get<ApiResponse<JobMatch>>(
    `/job-matches/${id}`
  );

  return response.data.data;
};

export const deleteJobMatch = async (
  id: string
): Promise<void> => {
  await api.delete(`/job-matches/${id}`);
};