import { Link } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import ResumePreview from "./ResumePreview";

const HeroSection = () => {
  return (
    <section className="bg-gradient-to-br from-primary-50 via-white to-purple-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">

        {/* Hero Content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-2 text-sm font-medium text-primary-700">
            <Sparkles size={16} />
            AI-Powered Resume Analysis
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Build a resume that gets you{" "}
            <span className="text-primary-600">
              noticed.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Analyze your resume with AI, discover missing
            skills, improve your ATS-style score, and
            prepare for your next career opportunity.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-6 py-3.5 font-semibold text-white hover:bg-primary-700"
            >
              Analyze My Resume
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-semibold text-slate-700 hover:bg-slate-50"
            >
              How It Works
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <CheckCircle2
                size={16}
                className="text-green-600"
              />
              AI Feedback
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2
                size={16}
                className="text-green-600"
              />
              ATS-style Scoring
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2
                size={16}
                className="text-green-600"
              />
              Skill Gap Analysis
            </span>
          </div>
        </div>

        {/* Dashboard Preview */}
        <ResumePreview />
      </div>
    </section>
  );
};

export default HeroSection;