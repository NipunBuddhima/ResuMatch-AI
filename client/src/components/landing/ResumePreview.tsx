import { CheckCircle2 } from "lucide-react";

const scores = [
  { label: "Technical Skills", score: 92 },
  { label: "Experience", score: 80 },
  { label: "Education", score: 95 },
  { label: "Formatting", score: 76 },
];

const ResumePreview = () => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">

      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-bold text-slate-900">
          Resume Analysis
        </h3>

        <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs text-green-600">
          <CheckCircle2 size={14} />
          Sample Report
        </span>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-6">
        <div
          className="flex h-32 w-32 items-center justify-center rounded-full"
          style={{
            background:
              "conic-gradient(#4F46E5 86%, #E0E7FF 0)",
          }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-4xl font-bold">86</span>
            <span className="text-xs text-slate-500">
              OUT OF 100
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-bold">ATS-style Score</h4>

          <p className="mt-1 font-medium text-green-600">
            Strong Resume
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Room for improvement
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {scores.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-600">
                {item.label}
              </span>

              <span className="font-semibold">
                {item.score}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-primary-100">
              <div
                className="h-full rounded-full bg-primary-500"
                style={{ width: `${item.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResumePreview;