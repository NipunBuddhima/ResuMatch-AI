import { Link } from "react-router-dom";

import type {
  AnalysisReport,
} from "../../types/analysisHistory.types";

import {
  downloadAnalysisReport,
} from "../../utils/downloadAnalysisReport";

import ReportPdfActions from "../reports/ReportPdfActions";

interface Props {
  report: AnalysisReport;
  onClose: () => void;
}

const ListSection = ({
  title,
  items,
}: {
  title: string;
  items: string[];
}) => (
  <section className="rounded-xl border border-slate-200 bg-white p-5">

    <h3 className="font-semibold text-slate-900">
      {title}
    </h3>

    {items.length === 0 ? (
      <p className="mt-3 text-sm text-slate-500">
        None recorded.
      </p>
    ) : (
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
        {items.map((item, index) => (
          <li key={`${index}-${item}`}>
            {item}
          </li>
        ))}
      </ul>
    )}
  </section>
);

const AnalysisReportDetail = ({
  report,
  onClose,
}: Props) => {

  const feedback = report.feedback;

  const score = report.overallScore;

  const scoreColor =
    score === null
      ? "#64748b"
      : score >= 75
        ? "#16a34a"
        : score >= 50
          ? "#d97706"
          : "#dc2626";

  return (
    <div className="space-y-6">

      {/* Report Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Analysis Report
            </h2>

            <p className="mt-2 break-all text-sm text-slate-600">
              {report.resumeName}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {new Date(
                report.createdAt
              ).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
          >
            Close
          </button>

        </div>

        {/* ATS Score */}
        <div className="mt-6 flex flex-wrap items-center gap-6">

          <div
            className="flex h-32 w-32 items-center justify-center rounded-full"
            style={{
              background:
                `conic-gradient(
                  ${scoreColor} ${(score ?? 0) * 3.6}deg,
                  #e2e8f0 0deg
                )`,
            }}
          >
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">

              <span
                className="text-3xl font-bold"
                style={{ color: scoreColor }}
              >
                {score === null
                  ? "N/A"
                  : `${score}%`}
              </span>

              <span className="text-xs text-slate-500">
                ATS Score
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">

            <p className="text-sm text-slate-600">
              AI Model: {report.model}
            </p>

            <p className="text-sm text-slate-600">
              Scoring version: {
                report.rubricVersion ??
                "Unavailable"
              }
            </p>

            <p className="text-xs text-slate-500">
              The score represents resume text coverage,
              not hiring probability.
            </p>
          </div>
        </div>

        {/* Action Buttons */}

        <div className="mt-6 space-y-3">

  <ReportPdfActions
    type="analysis"
    reportId={report.id}
  />

        <div className="mt-6 flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() =>
              downloadAnalysisReport(report)
            }
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Download Report (.txt)
          </button>

          {report.resumeName !== "Resume unavailable" && (
            <Link
              to={`/dashboard/analysis?resumeId=${report.resumeId}`}
              className="rounded-lg border border-primary-600 px-4 py-2 text-sm font-semibold text-primary-600 hover:bg-primary-50"
            >
              Open Detailed Analysis
            </Link>
          )}

        </div>
        </div>
      </section>

      {/* AI Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h3 className="font-semibold text-slate-900">
          AI Summary
        </h3>

        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
          {feedback.summary}
        </p>

      </section>

      {/* Strengths and Weaknesses */}
      <div className="grid gap-5 md:grid-cols-2">

        <ListSection
          title="Strengths"
          items={feedback.strengths ?? []}
        />

        <ListSection
          title="Weaknesses"
          items={feedback.weaknesses ?? []}
        />

        <ListSection
          title="Technical Skills"
          items={feedback.technicalSkills ?? []}
        />

        <ListSection
          title="Soft Skills"
          items={feedback.softSkills ?? []}
        />

        <ListSection
          title="Detected Sections"
          items={feedback.detectedSections ?? []}
        />

        <ListSection
          title="Missing Sections"
          items={feedback.missingSections ?? []}
        />

      </div>

      {/* Recommendations */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h3 className="font-semibold text-slate-900">
          Improvement Suggestions
        </h3>

        <div className="mt-4 space-y-4">

          {(feedback.suggestions ?? []).map(
            (suggestion, index) => (
              <div
                key={index}
                className="rounded-xl bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">

                  <h4 className="font-medium text-slate-800">
                    {suggestion.title}
                  </h4>

                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    suggestion.priority === "high"
                      ? "bg-red-100 text-red-700"
                      : suggestion.priority === "medium"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-green-100 text-green-700"
                  }`}>
                    {suggestion.priority}
                  </span>

                </div>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {suggestion.description}
                </p>

              </div>
            )
          )}

          {(feedback.suggestions ?? []).length === 0 && (
            <p className="text-sm text-slate-500">
              No suggestions recorded.
            </p>
          )}

        </div>
      </section>

    </div>
  );
};

export default AnalysisReportDetail;