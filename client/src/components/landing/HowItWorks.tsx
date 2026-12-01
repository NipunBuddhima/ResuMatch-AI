import {
  UploadCloud,
  BrainCircuit,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

const steps = [
  {
    icon: UploadCloud,
    title: "Upload Your Resume",
    description:
      "Upload your resume in PDF format to get started.",
  },
  {
    icon: BrainCircuit,
    title: "AI Analyzes Your Resume",
    description:
      "Our AI evaluates your resume content and relevant skills.",
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Get Your Analysis",
    description:
      "Receive an ATS-style score and actionable suggestions.",
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-slate-50 py-20"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            How It Works
          </h2>

          <p className="mt-4 text-slate-600">
            Improve your resume in three simple steps.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.title} className="text-center">
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">

                  <Icon size={34} />

                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                </div>

                <h3 className="mb-3 text-xl font-semibold">
                  {step.title}
                </h3>

                <p className="text-slate-600">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;