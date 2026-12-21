export interface HistoryQueryParams {
  page: number;
  limit: number;
  search: string;
  sort: "newest" | "oldest";
  dateFrom: string;
  dateTo: string;
}

export interface AnalysisHistoryItem {
  id: string;
  resumeId: string;
  resumeName: string;
  overallScore: number | null;
  createdAt: string;
}

export interface AnalysisSuggestion {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface ReportFeedback {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  technicalSkills: string[];
  softSkills: string[];
  detectedSections: string[];
  missingSections: string[];
  suggestions: AnalysisSuggestion[];
}

export interface AnalysisReport
  extends AnalysisHistoryItem {

  provider: string;
  model: string;
  promptVersion: string;
  rubricVersion: string | null;

  feedback: ReportFeedback;

  scoreReport: unknown;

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