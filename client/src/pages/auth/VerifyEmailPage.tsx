import {
  useState,
  type FormEvent,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

import authService from "../../services/auth.service";
import { getErrorMessage } from "../../utils/getErrorMessage";

const VerifyEmailPage = () => {
  const { hash } = useLocation();

  const token = new URLSearchParams(
    hash.slice(1)
  ).get("token");

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    if (!token) return;

    setError("");
    setLoading(true);

    try {
      await authService.verifyEmail(token);

      setVerified(true);
      setMessage("Email verified successfully!");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resend = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response =
        await authService.resendVerification(email);

      setMessage(response.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Activate your ResuMatch AI account"
    >
      <div className="space-y-5">

        {message && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {token && !verified && (
          <Button
            className="w-full"
            disabled={loading}
            onClick={verify}
          >
            {loading
              ? "Verifying..."
              : "Verify Email Address"}
          </Button>
        )}

        {!verified && (
          <form
            onSubmit={resend}
            className="space-y-4"
          >
            <p className="text-sm text-slate-600">
              Need a new verification link?
            </p>

            <Input
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={loading}
            >
              Resend Verification Email
            </Button>
          </form>
        )}

        <Link
          to="/login"
          className="block text-center font-semibold text-primary-600"
        >
          Go to Login
        </Link>
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailPage;