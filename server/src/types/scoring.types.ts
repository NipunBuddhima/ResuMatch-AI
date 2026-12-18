export interface ScoreCheck {
  label: string;

  points: number;

  passed: boolean;

  suggestion: string;
}

export interface CategoryScore {
  name: string;

  earned: number;

  max: number;

  percentage: number;

  checks: ScoreCheck[];
}

export type ScoreClassification =
  | "Strong coverage"
  | "Good coverage"
  | "Partial coverage"
  | "Limited coverage";

export interface ScoreReport {
  version: string;

  overallScore: number;

  classification: ScoreClassification;

  categories: CategoryScore[];

  recommendations: string[];
}