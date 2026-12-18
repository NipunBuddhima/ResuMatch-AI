import type {
  ScoreReport,
} from "./scoring.types";


export type SuggestionPriority =
  | "high"
  | "medium"
  | "low";

export interface AnalysisSuggestion {
  title: string;
  description: string;
  priority: SuggestionPriority;
}

export interface AnalysisFeedback {
  summary: string;

  strengths: string[];
  weaknesses: string[];

  technicalSkills: string[];
  softSkills: string[];

  detectedSections: string[];
  missingSections: string[];

  suggestions: AnalysisSuggestion[];
}

export interface AnalysisUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
}

export interface Analysis {
  id: string;
  resumeId: string;

  provider: string;
  model: string;
  promptVersion: string;

  status: "completed";

  feedback: AnalysisFeedback;
  usage: AnalysisUsage;

  overallScore: number | null;

  scoreReport?: ScoreReport | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateAnalysisData {
  consent: boolean;
  synthetic: boolean;
}