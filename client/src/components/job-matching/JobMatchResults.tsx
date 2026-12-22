import type {
  JobMatch,
  JobRequirement,
} from "../../types/jobMatch.types";

import ReportPdfActions from "../reports/ReportPdfActions";

interface Props {
  match: JobMatch;
}

const calculateCoverage = (
  requirements: JobRequirement[]
): number | null => {
  if (!requirements.length) {
    return null;
  }

  const matched = requirements.filter(
    (item) => item.matched
  ).length;

  return Math.round(
    (matched / requirements.length) * 100
  );
};

const CoverageBar = ({
  label,
  value,
}: {
  label: string;
  value: number | null;
}) => (
  <div>
    <div className="mb-2 flex justify-between text-sm">
      <span className="text-slate-600">
        {label}
      </span>

      <span className="font-semibold">
        {value === null ? "N/A" : `${value}%`}
      </span>
    </div>

    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-primary-600 transition-all"
        style={{ width: `${value ?? 0}%` }}
      />
    </div>
  </div>
);

const JobMatchResults = ({ match }: Props) => {
  const requiredCoverage = calculateCoverage(
    match.requirements.filter(
      (item) => item.priority === "required"
    )
  );

  const preferredCoverage = calculateCoverage(
    match.requirements.filter(
      (item) => item.priority === "preferred"
    )
  );

  const unspecifiedCoverage = calculateCoverage(
    match.requirements.filter(
      (item) => item.priority === "unspecified"
    )
  );

  const color =
    match.matchScore >= 75
      ? "#16a34a"
      : match.matchScore >= 50
        ? "#d97706"
        : "#dc2626";

  const scoreLabel =
    match.matchScore >= 75
      ? "Strong skill coverage"
      : match.matchScore >= 50
        ? "Moderate skill coverage"
        : "Limited skill coverage";

  return (
    <div className="space-y-6">

      {/* Score Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Job Match Report
        </h2>

        <div className="mt-5">
  <ReportPdfActions
    type="job-match"
    reportId={match._id}
  />
</div>

        <p className="mt-1 text-sm text-slate-500">
          {match.jobTitle}
        </p>

        <div className="mt-6 grid items-center gap-8 md:grid-cols-2">

          <div className="flex flex-col items-center">
            <div
              className="flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(
                  ${color} ${match.matchScore * 3.6}deg,
                  #e2e8f0 0deg
                )`,
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                <span
                  className="text-4xl font-bold"
                  style={{ color }}
                >
                  {match.matchScore}%
                </span>

                <span className="text-xs text-slate-500">
                  Job Match
                </span>
              </div>
            </div>

            <p
              className="mt-4 font-medium"
              style={{ color }}
            >
              {scoreLabel}
            </p>
          </div>

          <div className="space-y-4">
            <CoverageBar
              label="Required skills"
              value={requiredCoverage}
            />

            <CoverageBar
              label="Preferred skills"
              value={preferredCoverage}
            />

            <CoverageBar
              label="Other listed skills"
              value={unspecifiedCoverage}
            />
          </div>
        </div>

        <p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
          This score measures skill mentions in your CV.
          It does not measure your actual proficiency or
          likelihood of being hired.
        </p>
      </section>

      {/* Skill Comparison */}
      <div className="grid gap-6 md:grid-cols-2">

        <section className="rounded-2xl border border-green-200 bg-white p-6">
          <h3 className="font-semibold text-green-700">
            Matched Skills ({match.matchedSkills.length})
          </h3>

          <div className="mt-4 flex flex-wrap gap-2">
            {match.matchedSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700"
              >
                {skill}
              </span>
            ))}

            {match.matchedSkills.length === 0 && (
              <p className="text-sm text-slate-500">
                No skill matches identified.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-red-200 bg-white p-6">
          <h3 className="font-semibold text-red-700">
            Missing Skills ({match.missingSkills.length})
          </h3>

          <div className="mt-4 flex flex-wrap gap-2">
            {match.missingSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700"
              >
                {skill}
              </span>
            ))}

            {match.missingSkills.length === 0 && (
              <p className="text-sm text-green-600">
                All extracted skills were matched.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Detailed Requirements */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900">
          Detailed Skill Analysis
        </h3>

        <div className="mt-4 divide-y divide-slate-100">
          {match.requirements.map((item) => (
            <div
              key={item.skill}
              className="py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">

                <div className="flex flex-wrap items-center gap-2">

                  <span className="font-medium text-slate-800">
                    {item.skill}
                  </span>

                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs capitalize text-slate-600">
                    {item.priority}
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.matched
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {item.matched
                    ? "Matched"
                    : "Not found"}
                </span>

              </div>

              <p className="mt-2 text-sm text-slate-500">
                JD evidence: {item.evidence}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h3 className="font-semibold text-slate-900">
          Improvement Suggestions
        </h3>

        <ul className="mt-4 space-y-3">

          {match.recommendations.map((recommendation, index) => (
            <li
              key={index}
              className="flex gap-3 rounded-lg bg-primary-50 p-4 text-sm text-slate-700"
            >
              <span className="font-semibold text-primary-600">
                {index + 1}.
              </span>

              <span>{recommendation}</span>
            </li>
          ))}

        </ul>
      </section>

      {/* Original Description */}
      {match.jobDescription && (
        <details className="rounded-2xl border border-slate-200 bg-white p-6">
          <summary className="cursor-pointer font-semibold text-slate-900">
            Original Job Description
          </summary>

          <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-600">
            {match.jobDescription}
          </p>
        </details>
      )}

    </div>
  );
};

export default JobMatchResults;