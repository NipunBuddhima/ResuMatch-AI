import type {
  ScoreClassification,
} from "../../types/scoring.types";

interface OverallScoreProps {
  score: number;

  classification: ScoreClassification;
}

const scoreColors = {
  "Strong coverage": "#16A34A",

  "Good coverage": "#4F46E5",

  "Partial coverage": "#D97706",

  "Limited coverage": "#DC2626",
};

const OverallScore = ({
  score,
  classification,
}: OverallScoreProps) => {
  const safeScore = Math.max(
    0,
    Math.min(100, score)
  );

  const radius = 54;

  const circumference =
    2 * Math.PI * radius;

  const offset =
    circumference -
    (safeScore / 100) * circumference;

  const color =
    scoreColors[classification];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="text-lg font-semibold">
        Overall Resume Score
      </h2>

      <div className="mt-6 flex flex-wrap items-center gap-8">

        <div
          role="img"
          aria-label={`Resume score ${safeScore} out of 100`}
          className="relative h-40 w-40 shrink-0"
        >
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full"
            aria-hidden="true"
          >
            {/* Background circle */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="10"
            />

            {/* Score circle */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 70 70)"
              className="transition-all duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-4xl font-bold text-slate-900">
              {safeScore}
            </span>

            <span className="mt-1 text-xs text-slate-500">
              OUT OF 100
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">

          <p className="text-sm font-medium text-slate-500">
            ATS-style Score
          </p>

          <h3
            className="mt-2 text-2xl font-bold"
            style={{ color }}
          >
            {classification}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Your score is calculated using our
            weighted software engineering resume
            checklist.
          </p>

          <p className="mt-3 text-xs text-slate-400">
            Review the category breakdown to
            understand your score.
          </p>
        </div>
      </div>
    </section>
  );
};

export default OverallScore;