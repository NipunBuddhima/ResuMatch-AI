export type SkillPriority =
  | "required"
  | "preferred"
  | "unspecified";

export interface JobRequirement {
  skill: string;
  priority: SkillPriority;
  evidence: string;
  matched: boolean;
}

export interface JobMatchSummary {
  _id: string;
  resumeId: string;
  jobTitle: string;
  matchScore: number;
  createdAt: string;
}

export interface JobMatch extends JobMatchSummary {
  jobDescription?: string;

  requirements: JobRequirement[];
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];

  provider: string;
  model: string;
  consentAt: string;
  dataMode: "synthetic" | "paid";
  updatedAt: string;
}

export interface CreateJobMatchRequest {
  resumeId: string;
  jobTitle: string;
  jobDescription: string;
  consent: boolean;
  synthetic: boolean;
}

export interface JobMatchListResponse {
  matches: JobMatchSummary[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}