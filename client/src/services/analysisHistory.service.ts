import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  HistoryQueryParams,
  AnalysisHistoryResponse,
  AnalysisReport,
} from "../types/analysisHistory.types";

export const getAnalysisHistory = async (
  params: HistoryQueryParams
): Promise<AnalysisHistoryResponse> => {

  const response = await api.get<
    ApiResponse<AnalysisHistoryResponse>
  >(
    "/analysis/history",
    { params }
  );

  return response.data.data;
};

export const getAnalysisReport = async (
  id: string
): Promise<AnalysisReport> => {

  const response = await api.get<
    ApiResponse<AnalysisReport>
  >(
    `/analysis/history/${id}`
  );

  return response.data.data;
};

export const deleteAnalysisReport = async (
  id: string
): Promise<void> => {

  await api.delete(
    `/analysis/history/${id}`
  );
};