import type {
  IAnalysis,
} from "../models/Analysis.js";

export interface AnalysisHistoryItem {
  id: string;
  resumeId: string;
  resumeName: string;
  overallScore: number | null;
  createdAt: string;
}

export interface AnalysisReport extends AnalysisHistoryItem {
  provider: string;
  model: string;
  promptVersion: string;
  rubricVersion: string | null;
  feedback: IAnalysis["feedback"];
  scoreReport: IAnalysis["scoreReport"] | null;
  updatedAt: string;
}

export interface AnalysisHistoryResponse {
  reports: AnalysisHistoryItem[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}