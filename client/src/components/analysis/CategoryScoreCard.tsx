import { useState } from "react";

import {
  CheckCircle2,
  XCircle,
  ChevronDown,
} from "lucide-react";

import type {
  CategoryScore,
} from "../../types/scoring.types";

interface CategoryScoreCardProps {
  category: CategoryScore;
}

const CategoryScoreCard = ({
  category,
}: CategoryScoreCardProps) => {
  const [expanded, setExpanded] =
    useState(false);

  const percentage = Math.max(
    0,
    Math.min(100, category.percentage)
  );

  const progressColor =
    percentage >= 80
      ? "bg-green-500"
      : percentage >= 50
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded(!expanded)
        }
        className="flex w-full items-center justify-between gap-3 text-left"
      >

        <div className="min-w-0 flex-1">

          <h3 className="text-sm font-semibold">
            {category.name}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {percentage}% of available marks
          </p>
        </div>

        <span className="shrink-0 font-bold text-slate-800">
          {category.earned}/{category.max}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label={category.name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

      {/* Individual scoring checks */}
      {expanded && (
        <div className="mt-5 space-y-4 border-t pt-4">

          {category.checks.map((check) => (
            <div key={check.label}>

              <div className="flex items-center gap-3">

                {check.passed ? (
                  <CheckCircle2
                    size={18}
                    className="shrink-0 text-green-600"
                  />
                ) : (
                  <XCircle
                    size={18}
                    className="shrink-0 text-red-500"
                  />
                )}

                <span className="min-w-0 flex-1 text-sm text-slate-700">
                  {check.label}
                </span>

                <span className="shrink-0 text-sm font-medium">
                  {check.passed
                    ? check.points
                    : 0}
                  /{check.points}
                </span>
              </div>

              {!check.passed && (
                <p className="ml-8 mt-2 text-xs leading-relaxed text-slate-500">
                  {check.suggestion}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </article>
  );
};

export default CategoryScoreCard;