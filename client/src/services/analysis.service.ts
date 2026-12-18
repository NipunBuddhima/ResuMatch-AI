import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  Analysis,
  CreateAnalysisData,
} from "../types/analysis.types";

const analysisService = {
  async analyzeResume(
    resumeId: string,
    data: CreateAnalysisData
  ) {
    const response = await api.post<
      ApiResponse<Analysis>
    >(
      `/analysis/resume/${resumeId}`,
      data,
      {
        timeout: 90_000,
      }
    );

    return response.data.data;
  },

  async getAnalysisByResume(
    resumeId: string
  ) {
    const response = await api.get<
      ApiResponse<Analysis | null>
    >(
      `/analysis/resume/${resumeId}`
    );

    return response.data.data;
  },

  async getAnalysisById(
    analysisId: string
  ) {
    const response = await api.get<
      ApiResponse<Analysis>
    >(
      `/analysis/${analysisId}`
    );

    return response.data.data;
  },
};

export default analysisService;