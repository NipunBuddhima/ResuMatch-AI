import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-r from-primary-700 to-secondary px-8 py-16 text-center text-white">

        <h2 className="text-3xl font-bold sm:text-4xl">
          Ready to improve your resume?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-primary-100">
          Take the next step in your career with
          AI-powered resume insights and personalized
          improvement suggestions.
        </p>

        <Link
          to="/register"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 font-semibold text-primary-700 hover:bg-primary-50"
        >
          Get Started
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
};

export default CTASection;