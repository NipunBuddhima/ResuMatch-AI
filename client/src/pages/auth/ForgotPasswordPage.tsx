import {
  useState,
  type FormEvent,
} from "react";

import { Link } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import authService from "../../services/auth.service";
import { getErrorMessage } from "../../utils/getErrorMessage";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: FormEvent
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response =
        await authService.forgotPassword(email);

      setMessage(response.message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email to receive a reset link"
    >
      {message && (
        <p
          role="status"
          className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="mb-5 text-sm text-red-600">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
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
          className="w-full"
          disabled={loading}
        >
          {loading
            ? "Sending..."
            : "Send Reset Link"}
        </Button>
      </form>

      <Link
        to="/login"
        className="mt-6 block text-center text-sm text-primary-600"
      >
        Back to Login
      </Link>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;