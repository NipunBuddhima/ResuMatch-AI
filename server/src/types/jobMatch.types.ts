export type SkillPriority =
  | "required"
  | "preferred"
  | "unspecified";

export interface JobRequirement {
  skill: string;
  priority: SkillPriority;
  evidence: string;
}

export interface MatchedRequirement extends JobRequirement {
  matched: boolean;
}

export interface JobMatchResult {
  matchScore: number;
  requirements: MatchedRequirement[];
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
}