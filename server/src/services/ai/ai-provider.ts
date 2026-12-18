import type {
  AnalysisFeedback,
} from "../../validators/analysis.validator.js";

export interface AIUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
}

export interface AIAnalysisResult {
  provider: string;
  model: string;

  feedback: AnalysisFeedback;

  usage: AIUsage;
}

export interface AIProvider {
  analyzeResume(
    resumeText: string
  ): Promise<AIAnalysisResult>;
}