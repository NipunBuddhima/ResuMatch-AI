import {
  Sparkles,
  BarChart3,
  Target,
  ListChecks,
  FilePenLine,
  FileDown,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Resume Analysis",
    description:
      "Get intelligent feedback on your resume using AI-powered analysis.",
  },
  {
    icon: BarChart3,
    title: "ATS-style Scoring",
    description:
      "Evaluate your resume against a structured scoring framework.",
  },
  {
    icon: Target,
    title: "Job Matching",
    description:
      "Compare your resume with a specific job description.",
  },
  {
    icon: ListChecks,
    title: "Skill Gap Analysis",
    description:
      "Identify missing skills and relevant keywords.",
  },
  {
    icon: FilePenLine,
    title: "Resume Improvement",
    description:
      "Improve your professional summary and experience bullet points.",
  },
  {
    icon: FileDown,
    title: "PDF Reports",
    description:
      "Download detailed resume analysis reports.",
  },
];

const FeaturesSection = () => {
  return (
    <section
      id="features"
      className="scroll-mt-20 bg-white py-20"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="font-semibold uppercase tracking-widest text-primary-600">
            Features
          </span>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Everything you need to stand out
          </h2>

          <p className="mt-4 text-slate-600">
            Powerful tools designed to help you build
            a stronger and more relevant resume.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-200 p-7 transition-shadow hover:shadow-lg"
              >
                <div className="mb-5 inline-flex rounded-xl bg-primary-50 p-3 text-primary-600">
                  <Icon size={26} />
                </div>

                <h3 className="mb-3 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;