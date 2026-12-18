import {
  Lightbulb,
  CheckCircle2,
} from "lucide-react";

interface ScoreRecommendationsProps {
  recommendations: string[];
}

const ScoreRecommendations = ({
  recommendations,
}: ScoreRecommendationsProps) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">

      <div className="flex items-center gap-3">

        <div className="rounded-lg bg-amber-50 p-3">
          <Lightbulb
            size={24}
            className="text-amber-600"
          />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            Score-based Improvements
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Prioritized using missed scoring criteria
          </p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-green-50 p-4">

          <CheckCircle2
            size={20}
            className="shrink-0 text-green-600"
          />

          <p className="text-sm text-green-700">
            Your resume currently meets all checks
            in this scoring rubric.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">

          {recommendations.map(
            (recommendation, index) => (
              <div
                key={`${index}-${recommendation}`}
                className="flex items-start gap-4 rounded-lg border border-slate-200 p-4"
              >

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                  {index + 1}
                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                  {recommendation}
                </p>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
};

export default ScoreRecommendations;