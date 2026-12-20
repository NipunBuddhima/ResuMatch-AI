export type ImprovementMode =
  | "summary"
  | "bullet"
  | "project";

export interface AIRewriteOutput {
  rewrittenText: string;
  sourceEvidence: string[];
  improvementTips: string[];
  followUpQuestions: string[];
}

export interface RewriteResult extends AIRewriteOutput {
  kind: "rewrite";
  mode: ImprovementMode;
  originalText: string;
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