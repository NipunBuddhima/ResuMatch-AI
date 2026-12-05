import {
  useState,
  type FormEvent,
} from "react";

import {
  useLocation,
  Link,
} from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import authService from "../../services/auth.service";

import { setSession } from "../../api/axios";
import { getErrorMessage } from "../../utils/getErrorMessage";

const ResetPasswordPage = () => {
  const { hash } = useLocation();

  const token = new URLSearchParams(
    hash.slice(1)
  ).get("token");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    setError("");

    if (!token) {
      setError("Invalid password reset link");
      return;
    }

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    ) {
      setError(
        "Use at least 8 characters and no more than 72 bytes"
      );

      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(
        token,
        password
      );

      setSession(null);
      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Create a new password for your account"
    >
      {success ? (
        <>
          <p
            role="status"
            className="rounded-lg bg-green-50 p-4 text-green-700"
          >
            Password reset successfully.
          </p>

          <Link
            to="/login"
            className="mt-6 block text-center font-semibold text-primary-600"
          >
            Sign in with your new password
          </Link>
        </>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {(!token || error) && (
            <p role="alert" className="text-sm text-red-600">
              {error || "Invalid reset link"}
            </p>
          )}

          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !token}
          >
            {loading
              ? "Resetting..."
              : "Reset Password"}
          </Button>

          <Link
            to="/forgot-password"
            className="block text-center text-sm text-primary-600"
          >
            Request a new reset link
          </Link>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPasswordPage;