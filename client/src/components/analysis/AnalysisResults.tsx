import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Code2,
  Users,
  FileText,
  Lightbulb,
  Info,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import type {
  Analysis,
} from "../../types/analysis.types";

import {
  formatDate,
} from "../../utils/format";

import ScorePanel from "./ScorePanel";

interface FeedbackListProps {
  title: string;
  items: string[];
  icon: LucideIcon;
  color: string;
}

const FeedbackList = ({
  title,
  items,
  icon: Icon,
  color,
}: FeedbackListProps) => {
  return (
    <section className="rounded-xl border bg-white p-5">

      <div className="flex items-center gap-3">
        <Icon
          size={22}
          className={color}
        />

        <h2 className="font-semibold">
          {title}
        </h2>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No items identified.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex items-start gap-3 text-sm leading-relaxed text-slate-600"
            >
              <span
                className={`mt-1 ${color}`}
              >
                •
              </span>

              <span className="min-w-0 break-words">
                {item}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

interface SkillListProps {
  title: string;
  skills: string[];
  icon: LucideIcon;
}

const SkillList = ({
  title,
  skills,
  icon: Icon,
}: SkillListProps) => {
  return (
    <section className="rounded-xl border bg-white p-5">

      <div className="flex items-center gap-3">
        <Icon
          size={21}
          className="text-primary-600"
        />

        <h2 className="font-semibold">
          {title}
        </h2>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">

        {skills.length === 0 ? (
          <p className="text-sm text-slate-400">
            No skills identified.
          </p>
        ) : (
          [...new Set(skills)].map((skill) => (
            <span
              key={skill}
              className="max-w-full break-words rounded-lg bg-primary-50 px-3 py-2 text-xs font-medium text-primary-700"
            >
              {skill}
            </span>
          ))
        )}
      </div>
    </section>
  );
};

const priorityColors = {
  high: "bg-red-50 text-red-700",

  medium: "bg-amber-50 text-amber-700",

  low: "bg-slate-100 text-slate-600",
};

const AnalysisResults = ({
  analysis,
}: {
  analysis: Analysis;
}) => {
  const { feedback } = analysis;

  return (
    <div className="space-y-6">

      {/* Success banner */}
      <div className="flex items-start gap-4 rounded-xl border border-green-200 bg-green-50 p-5">

        <CheckCircle2
          size={28}
          className="shrink-0 text-green-600"
        />

        <div>
          <h2 className="font-semibold text-green-700">
            Analysis completed
          </h2>

          <p className="mt-1 text-sm text-green-600">
            Your AI-generated resume feedback is ready.
          </p>
        </div>
      </div>

      {analysis.scoreReport ? (
  <ScorePanel
    report={analysis.scoreReport}
  />
) : (
  <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">

    <h3 className="font-semibold text-amber-800">
      Resume score unavailable
    </h3>

    <p className="mt-2 text-sm text-amber-700">
      This analysis does not have a saved
      scoring report yet.
    </p>
  </div>
)}

      {/* Summary */}
      <section className="rounded-xl border bg-white p-6">

        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary-50 p-3">
            <Sparkles
              size={24}
              className="text-primary-600"
            />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Professional Summary
            </h2>

            <p className="text-xs text-slate-500">
              AI assessment of your resume
            </p>
          </div>
        </div>

        <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
          {feedback.summary}
        </p>
      </section>

      {/* Strengths and Weaknesses */}
      <div className="grid gap-5 md:grid-cols-2">

        <FeedbackList
          title="Strengths"
          items={feedback.strengths}
          icon={CheckCircle2}
          color="text-green-600"
        />

        <FeedbackList
          title="Areas for Improvement"
          items={feedback.weaknesses}
          icon={AlertTriangle}
          color="text-amber-600"
        />
      </div>

      {/* Skills */}
      <div className="grid gap-5 md:grid-cols-2">

        <SkillList
          title="Technical Skills"
          skills={feedback.technicalSkills}
          icon={Code2}
        />

        <SkillList
          title="Soft Skills"
          skills={feedback.softSkills}
          icon={Users}
        />
      </div>

      {/* Resume sections */}
      <div className="grid gap-5 md:grid-cols-2">

        <FeedbackList
          title="Detected Sections"
          items={feedback.detectedSections}
          icon={FileText}
          color="text-green-600"
        />

        <FeedbackList
          title="Potential Missing Sections"
          items={feedback.missingSections}
          icon={FileText}
          color="text-amber-600"
        />
      </div>

      {/* Suggestions */}
      <section className="rounded-xl border bg-white p-6">

        <div className="flex items-center gap-3">
          <Lightbulb
            size={24}
            className="text-primary-600"
          />

          <h2 className="text-lg font-semibold">
            Recommended Improvements
          </h2>
        </div>

        <div className="mt-5 space-y-4">

          {feedback.suggestions.length === 0 && (
            <p className="text-sm text-slate-400">
              No suggestions were generated.
            </p>
          )}

          {feedback.suggestions.map(
            (suggestion, index) => (
              <article
                key={index}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">

                  <h3 className="break-words text-sm font-semibold">
                    {index + 1}.{" "}
                    {suggestion.title}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                      priorityColors[suggestion.priority]
                    }`}
                  >
                    {suggestion.priority} priority
                  </span>
                </div>

                <p className="mt-3 break-words text-sm leading-relaxed text-slate-600">
                  {suggestion.description}
                </p>
              </article>
            )
          )}
        </div>
      </section>

      {/* Analysis metadata */}
      <section className="rounded-xl border bg-white p-5">

        <h2 className="font-semibold">
          Analysis Information
        </h2>

        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">

          <div>
            <dt className="text-slate-500">
              AI provider
            </dt>

            <dd className="mt-1 font-medium capitalize">
              {analysis.provider}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">
              Model
            </dt>

            <dd className="mt-1 break-all font-medium">
              {analysis.model}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">
              Analyzed on
            </dt>

            <dd className="mt-1 font-medium">
              {formatDate(analysis.createdAt)}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">
              Total tokens
            </dt>

            <dd className="mt-1 font-medium">
              {analysis.usage.totalTokens
                ?.toLocaleString() ?? "Unavailable"}
            </dd>
          </div>
        </dl>
      </section>

      {/* AI disclaimer */}
      <div className="flex items-start gap-3 rounded-xl bg-slate-100 p-5">

        <Info
          size={20}
          className="shrink-0 text-slate-500"
        />

        <p className="text-xs leading-relaxed text-slate-600">
          This feedback is AI-generated and may
          contain inaccuracies. Review all suggestions
          before updating your resume. This report is
          not an official ATS assessment or hiring
          decision.
        </p>
      </div>
    </div>
  );
};

export default AnalysisResults;