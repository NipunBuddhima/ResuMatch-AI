import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const AuthLayout = ({
  title,
  subtitle,
  children,
}: AuthLayoutProps) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-purple-50 px-4 py-12">

      <div className="w-full max-w-md">

        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <div className="rounded-lg bg-primary-600 p-2">
            <FileText
              size={24}
              className="text-white"
            />
          </div>

          <span className="text-xl font-bold">
            ResuMatch
            <span className="text-primary-600">
              {" "}AI
            </span>
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold">
              {title}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {subtitle}
            </p>
          </div>

          {children}
        </div>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-slate-500 hover:text-primary-600"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default AuthLayout;