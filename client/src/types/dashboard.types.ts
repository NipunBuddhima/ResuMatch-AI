export interface ScoreHistoryItem {
  date: string;
  score: number;
}

export interface DashboardStats {
  totalResumes: number;
  totalAnalyses: number;
  averageScore: number | null;
  totalJobMatches: number;
  scoreHistory: ScoreHistoryItem[];
}

export interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;

  href?: string | null
}