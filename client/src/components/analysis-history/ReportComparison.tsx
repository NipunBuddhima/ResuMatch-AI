import type {
  AnalysisReport,
} from "../../types/analysisHistory.types";

interface Props {
  first: AnalysisReport;
  second: AnalysisReport;
  onClose: () => void;
}

const normalizeSkill = (
  skill: string
): string => {
  return skill
    .normalize("NFKC")
    .trim()
    .toLowerCase();
};

const SkillList = ({
  title,
  skills,
}: {
  title: string;
  skills: string[];
}) => (
  <div className="rounded-xl border border-slate-200 p-4">

    <h4 className="text-sm font-semibold text-slate-800">
      {title}
    </h4>

    <div className="mt-3 flex flex-wrap gap-2">

      {skills.map((skill) => (
        <span
          key={skill}
          className="rounded-full bg-primary-50 px-3 py-1 text-xs text-primary-700"
        >
          {skill}
        </span>
      ))}

      {skills.length === 0 && (
        <p className="text-xs text-slate-500">
          None identified.
        </p>
      )}

    </div>
  </div>
);

const ScoreCard = ({
  label,
  report,
}: {
  label: string;
  report: AnalysisReport;
}) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

    <p className="text-xs font-medium text-slate-500">
      {label}
    </p>

    <h3 className="mt-2 break-all text-sm font-semibold text-slate-800">
      {report.resumeName}
    </h3>

    <div className="mt-4 text-3xl font-bold text-primary-600">
      {report.overallScore === null
        ? "N/A"
        : `${report.overallScore}%`}
    </div>

    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">

      <div
        className="h-full rounded-full bg-primary-600"
        style={{
          width:
            `${report.overallScore ?? 0}%`,
        }}
      />

    </div>

    <p className="mt-3 text-xs text-slate-500">
      {new Date(
        report.createdAt
      ).toLocaleDateString()}
    </p>

  </div>
);

const ReportComparison = ({
  first,
  second,
  onClose,
}: Props) => {

  const firstScore =
    first.overallScore;

  const secondScore =
    second.overallScore;

  const comparable =
    first.rubricVersion !== null &&
    first.rubricVersion ===
      second.rubricVersion &&
    firstScore !== null &&
    secondScore !== null;

  const scoreDifference =
    comparable &&
    firstScore !== null &&
    secondScore !== null
      ? secondScore - firstScore
      : null;

  const firstSkills = Array.from(
    new Set(
      (first.feedback.technicalSkills ?? [])
      .map(normalizeSkill)
      .filter(Boolean)
    )
  );

  const secondSkills = Array.from(
    new Set(
      (second.feedback.technicalSkills ?? [])
      .map(normalizeSkill)
      .filter(Boolean)
    )
  );

  const commonSkills =
    firstSkills.filter((skill) =>
      secondSkills.includes(skill)
    );

  const firstOnly =
    firstSkills.filter((skill) =>
      !secondSkills.includes(skill)
    );

  const secondOnly =
    secondSkills.filter((skill) =>
      !firstSkills.includes(skill)
    );

  const metrics = [
    {
      label: "Technical skills reported",
      first: firstSkills.length,
      second: secondSkills.length,
    },
    {
      label: "Strengths reported",
      first:
        first.feedback.strengths?.length ?? 0,
      second:
        second.feedback.strengths?.length ?? 0,
    },
    {
      label: "Missing sections",
      first:
        first.feedback.missingSections?.length ?? 0,
      second:
        second.feedback.missingSections?.length ?? 0,
    },
    {
      label: "Improvement suggestions",
      first:
        first.feedback.suggestions?.length ?? 0,
      second:
        second.feedback.suggestions?.length ?? 0,
    },
  ];

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-xl font-bold text-slate-900">
          Analysis Comparison
        </h2>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
        >
          Close Comparison
        </button>

      </div>

      <div className="grid gap-4 md:grid-cols-2">

        <ScoreCard
          label="Report A"
          report={first}
        />

        <ScoreCard
          label="Report B"
          report={second}
        />

      </div>

      {scoreDifference !== null ? (
        <div className={`rounded-xl p-4 text-center ${
          scoreDifference >= 0
            ? "bg-green-50 text-green-700"
            : "bg-amber-50 text-amber-800"
        }`}>

          <p className="text-2xl font-bold">
            {scoreDifference > 0 ? "+" : ""}
            {scoreDifference} points
          </p>

          <p className="mt-1 text-sm">
            ATS score difference: Report B minus Report A
          </p>

        </div>
      ) : (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          Scores cannot be directly compared because
          compatible rubric versions or saved scores are unavailable.
        </p>
      )}

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead>
            <tr className="border-b bg-slate-50 text-left">
              <th className="p-3">Metric</th>
              <th className="p-3">Report A</th>
              <th className="p-3">Report B</th>
            </tr>
          </thead>

          <tbody>
            {metrics.map((item) => (
              <tr
                key={item.label}
                className="border-b border-slate-100"
              >
                <td className="p-3 text-slate-600">
                  {item.label}
                </td>

                <td className="p-3 font-medium">
                  {item.first}
                </td>

                <td className="p-3 font-medium">
                  {item.second}
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-3">

        <SkillList
          title="Common Skills"
          skills={commonSkills}
        />

        <SkillList
          title="Only in Report A"
          skills={firstOnly}
        />

        <SkillList
          title="Only in Report B"
          skills={secondOnly}
        />

      </div>

      <p className="text-xs leading-5 text-slate-500">
        AI-extracted skill counts can vary between reports.
        A skill appearing in Report B does not establish
        that the candidate has newly acquired that skill.
      </p>

    </section>
  );
};

export default ReportComparison;