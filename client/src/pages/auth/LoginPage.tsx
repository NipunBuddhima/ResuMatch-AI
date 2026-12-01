import { Link } from "react-router-dom";
import { FileText } from "lucide-react";

const LoginPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-50 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">

        <FileText
          className="mx-auto mb-5 text-primary-600"
          size={40}
        />

        <h1 className="text-3xl font-bold">
          Welcome Back
        </h1>

        <p className="mt-3 text-slate-500">
          Login functionality will be implemented in Sprint 3.
        </p>

        <Link
          to="/register"
          className="mt-6 block font-semibold text-primary-600"
        >
          Create an account
        </Link>

        <Link
          to="/"
          className="mt-4 block text-sm text-slate-500"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;