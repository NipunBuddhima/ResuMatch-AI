import { Link } from "react-router-dom";

import {
  UploadCloud,
  Sparkles,
  Target,
  ChevronRight,
} from "lucide-react";

const actions = [
  {
    title: "Upload Resume",
    description: "Add a new CV",
    path: "/dashboard/resumes/upload",
    icon: UploadCloud,
  },
  {
    title: "Analyze Resume",
    description: "Get AI-powered feedback",
    path: "/dashboard/analysis",
    icon: Sparkles,
  },
  {
    title: "Match a Job",
    description: "Compare job requirements",
    path: "/dashboard/job-matching",
    icon: Target,
  },
];

const QuickActions = () => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold">
        Quick Actions
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Get started with your next step.
      </p>

      <div className="mt-5 space-y-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              to={action.path}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-primary-500 hover:bg-primary-50"
            >
              <div className="shrink-0 rounded-lg bg-primary-50 p-3 text-primary-600">
                <Icon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">
                  {action.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {action.description}
                </p>
              </div>

              <ChevronRight
                size={18}
                className="shrink-0 text-slate-400"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default QuickActions;