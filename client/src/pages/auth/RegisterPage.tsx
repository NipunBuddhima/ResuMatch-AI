import { Link } from "react-router-dom";
import { UserPlus } from "lucide-react";

const RegisterPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-50 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">

        <UserPlus
          className="mx-auto mb-5 text-primary-600"
          size={40}
        />

        <h1 className="text-3xl font-bold">
          Create Your Account
        </h1>

        <p className="mt-3 text-slate-500">
          Registration functionality will be implemented
          in Sprint 3.
        </p>

        <Link
          to="/login"
          className="mt-6 block font-semibold text-primary-600"
        >
          Already have an account? Log in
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

export default RegisterPage;