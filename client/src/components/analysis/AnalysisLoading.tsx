import {
  Sparkles,
  Loader2,
} from "lucide-react";

const AnalysisLoading = () => {
  return (
    <section
      role="status"
      className="flex flex-col items-center rounded-xl border border-primary-100 bg-white px-6 py-16 text-center"
    >
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary-50">

        <Loader2
          size={92}
          strokeWidth={1}
          className="absolute animate-spin text-primary-500"
        />

        <Sparkles
          size={36}
          className="text-primary-600"
        />
      </div>

      <h2 className="mt-6 text-xl font-bold">
        Analyzing your resume...
      </h2>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
        Gemini AI is reviewing your resume,
        identifying skills, and generating
        improvement suggestions.
      </p>

      <div className="mt-6 h-2 w-full max-w-sm overflow-hidden rounded-full bg-primary-100">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-primary-500" />
      </div>

      <p className="mt-5 text-xs text-slate-400">
        Please keep this page open.
      </p>
    </section>
  );
};

export default AnalysisLoading;