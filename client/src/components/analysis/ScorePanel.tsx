import { Info } from "lucide-react";

import OverallScore from "./OverallScore";

import CategoryScoreCard from
  "./CategoryScoreCard";

import ScoreRecommendations from
  "./ScoreRecommendations";

import type {
  ScoreReport,
} from "../../types/scoring.types";

interface ScorePanelProps {
  report: ScoreReport;
}

const ScorePanel = ({
  report,
}: ScorePanelProps) => {
  return (
    <div className="space-y-6">

      {/* Overall score */}
      <OverallScore
        score={report.overallScore}
        classification={report.classification}
      />

      {/* Category breakdown */}
      <section className="space-y-4">

        <div>
          <h2 className="text-xl font-bold">
            Score Breakdown
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Expand each category to see how
            your marks were calculated.
          </p>
        </div>

        <div className="space-y-3">

          {report.categories.map((category) => (
            <CategoryScoreCard
              key={category.name}
              category={category}
            />
          ))}
        </div>
      </section>

      {/* Prioritized suggestions */}
      <ScoreRecommendations
        recommendations={report.recommendations}
      />

      {/* Methodology disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50 p-5">

        <Info
          size={22}
          className="shrink-0 text-primary-600"
        />

        <div>

          <h3 className="text-sm font-semibold text-primary-700">
            About your score
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            This score uses a custom checklist for
            English software engineering resumes.
            It evaluates patterns in extracted text
            and does not measure hiring likelihood,
            actual technical proficiency or complete
            visual formatting.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Scoring version: {report.version}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ScorePanel;