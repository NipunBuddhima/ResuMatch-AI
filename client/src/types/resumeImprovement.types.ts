export type RewriteMode =
  | "summary"
  | "bullet"
  | "project";

export type ImprovementMode =
  | RewriteMode
  | "keywords";

export interface RewriteRequest {
  mode: RewriteMode;
  text: string;
  targetRole: string;
  consent: boolean;
  synthetic: boolean;
}

export interface KeywordRequest {
  mode: "keywords";
  text: string;
  jobDescription: string;
  consent: boolean;
  synthetic: boolean;
}

export type ImprovementRequest =
  | RewriteRequest
  | KeywordRequest;

export interface RewriteResult {
  kind: "rewrite";
  mode: RewriteMode;
  originalText: string;
  rewrittenText: string;
  sourceEvidence: string[];
  improvementTips: string[];
  followUpQuestions: string[];
  provider: string;
  model: string;
}

export interface KeywordResult {
  kind: "keywords";
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendations: string[];
  provider: string;
  model: string;
}

export type ImprovementResult =
  | RewriteResult
  | KeywordResult;