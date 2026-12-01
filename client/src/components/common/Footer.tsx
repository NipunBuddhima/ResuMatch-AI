import { FileText } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-12">

        <div className="grid gap-10 md:grid-cols-3">

          <div>
            <Link to="/" className="flex items-center gap-2">
              <FileText className="text-primary-500" />

              <span className="text-xl font-bold">
                ResuMatch AI
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              An AI-powered resume analysis platform
              designed to help job seekers prepare
              for better career opportunities.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Product</h3>

            <div className="space-y-3 text-sm text-slate-400">
              <a href="/#features" className="block hover:text-white">
                Features
              </a>

              <a href="/#how-it-works" className="block hover:text-white">
                How It Works
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Account</h3>

            <div className="space-y-3 text-sm text-slate-400">
              <Link to="/login" className="block hover:text-white">
                Log In
              </Link>

              <Link to="/register" className="block hover:text-white">
                Create Account
              </Link>
            </div>
          </div>

        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} ResuMatch AI.
          All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;