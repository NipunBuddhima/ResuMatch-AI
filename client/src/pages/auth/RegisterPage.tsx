import { useState } from "react";
import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Loader2,
  MailCheck,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import authService from "../../services/auth.service";

import {
  registerSchema,
  type RegisterFormData,
} from "../../schemas/auth.schema";

import { getErrorMessage } from "../../utils/getErrorMessage";

const RegisterPage = () => {
  const [apiError, setApiError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (
    data: RegisterFormData
  ) => {
    setApiError("");

    try {
      const response =
        await authService.register({
          name: data.name,
          email: data.email,
          password: data.password,
        });

      setSuccess(
        response.message ||
        "Please verify your email address."
      );
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  if (success) {
    return (
      <AuthLayout
        title="Account created"
        subtitle="Verify your email to continue"
      >
        <MailCheck
          size={54}
          className="mx-auto text-green-600"
        />

        <p
          role="status"
          className="mt-5 text-center text-slate-600"
        >
          {success}
        </p>

        <Link
          to="/login"
          className="mt-6 block rounded-lg bg-primary-600 py-3 text-center font-semibold text-white"
        >
          Go to Login
        </Link>

        <Link
          to="/verify-email"
          className="mt-4 block text-center text-sm text-primary-600"
        >
          Resend verification email
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start improving your resume today"
    >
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
        className="space-y-4"
        noValidate
      >
        <Input
          label="Full name"
          placeholder="Enter your full name"
          autoComplete="name"
          {...register("name")}
          error={errors.name?.message}
        />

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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          {...register("password")}
          error={errors.password?.message}
        />

        <Input
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          autoComplete="new-password"
          {...register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2
                size={18}
                className="animate-spin"
              />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary-600"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;