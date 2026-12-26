import HeroSection from "../components/landing/HeroSection";
import FeaturesSection from "../components/landing/FeaturesSection";
import HowItWorks from "../components/landing/HowItWorks";
import CTASection from "../components/landing/CTASection";

const HomePage = () => {
  return (
    <>
      {/* Public Demo Banner */}
      {import.meta.env.VITE_PUBLIC_DEMO_MODE === "true" && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p className="font-semibold">
              Public Portfolio Demo
            </p>

            <p className="mt-1">
              Use fictional sample data only. AI responses
              are recorded demonstrations.
            </p>

            <a
              href="/demo-guide.html"
              className="mt-2 inline-block font-medium underline"
            >
              View demo guide
            </a>
          </div>
        </div>
      )}

      <HeroSection />
      <FeaturesSection />
      <HowItWorks />
      <CTASection />
    </>
  );
};

export default HomePage;