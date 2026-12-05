import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileText,
  BarChart3,
  Target,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import Button from "../../components/ui/Button";
import { getErrorMessage } from "../../utils/getErrorMessage";

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const stats = [
    {
      title: "Total Resumes",
      value: 0,
      icon: FileText,
    },
    {
      title: "Total Analyses",
      value: 0,
      icon: BarChart3,
    },
    {
      title: "Job Matches",
      value: 0,
      icon: Target,
    },
  ];

  const handleLogout = async () => {
    setLoading(true);
    setError("");

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">

          <h2 className="text-xl font-bold">
            ResuMatch
            <span className="text-primary-600">
              {" "}AI
            </span>
          </h2>

          <div className="flex items-center gap-4">

            <span className="hidden text-sm text-slate-600 sm:block">
              {user?.name}
            </span>

            <Button
              variant="outline"
              disabled={loading}
              onClick={handleLogout}
            >
              <LogOut size={16} />
              {loading ? "Signing out..." : "Logout"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">

        {error && (
          <p role="alert" className="mb-5 text-red-600">
            {error}
          </p>
        )}

        <h1 className="text-3xl font-bold">
          Welcome, {user?.name}!
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your resumes and career insights.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border bg-white p-6"
              >
                <Icon
                  size={28}
                  className="text-primary-600"
                />

                <h3 className="mt-4 text-3xl font-bold">
                  {stat.value}
                </h3>

                <p className="mt-1 text-slate-500">
                  {stat.title}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border bg-white p-10 text-center">

          <ShieldCheck
            size={50}
            className="mx-auto text-green-600"
          />

          <h2 className="mt-4 text-xl font-bold">
            Authentication Successful
          </h2>

          <p className="mt-2 text-slate-500">
            Your account is securely authenticated.
          </p>

          <p className="mt-3 text-sm text-slate-400">
            Full dashboard implementation in Sprint 4.
          </p>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;