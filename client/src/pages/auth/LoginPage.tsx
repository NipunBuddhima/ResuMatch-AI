import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import { useAuth } from "../../hooks/useAuth";

import {
  loginSchema,
  type LoginFormData,
} from "../../schemas/auth.schema";

import { getErrorMessage } from "../../utils/getErrorMessage";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const location = useLocation();

  const successMessage =
  location.state?.message as string | undefined;

  const [apiError, setApiError] =
    useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (
    data: LoginFormData
  ) => {
    setApiError("");

    try {
      await login(data);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your ResuMatch AI account"
    >
      {successMessage && (
  <div
    role="status"
    className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
  >
    {successMessage}
  </div>
)}
      {apiError && (
        <div
          role="alert"
          className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {apiError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          {...register("email")}
          error={errors.email?.message}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          {...register("password")}
          error={errors.password?.message}
        />

        <div className="text-right">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary-600"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2
                size={18}
                className="animate-spin"
              />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary-600"
        >
          Sign up
        </Link>
      </p>

      <Link
        to="/verify-email"
        className="mt-4 block text-center text-sm text-primary-600"
      >
        Resend verification email
      </Link>
    </AuthLayout>
  );
};

export default LoginPage;