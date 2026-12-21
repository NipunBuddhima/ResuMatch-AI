import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import {
  Files,
  Sparkles,
  ChartNoAxesCombined,
  Target,
  Plus,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import dashboardService from "../../services/dashboard.service";

import StatCard from "../../components/dashboard/StatCard";
import ScoreChart from "../../components/dashboard/ScoreChart";
import QuickActions from "../../components/dashboard/QuickActions";
import RecentActivity from "../../components/dashboard/RecentActivity";

import PageLoader from "../../components/ui/PageLoader";
import Button from "../../components/ui/Button";

const DashboardPage = () => {
  const { user } = useAuth();

  const statsQuery = useQuery({
    queryKey: ["dashboard", user?.id, "stats"],
    queryFn: dashboardService.getStats,
    enabled: Boolean(user?.id),
  });

  const activityQuery = useQuery({
    queryKey: ["dashboard", user?.id, "activity"],
    queryFn: dashboardService.getActivity,
    enabled: Boolean(user?.id),
  });

  if (
    statsQuery.isPending ||
    activityQuery.isPending
  ) {
    return <PageLoader />;
  }

  if (
    statsQuery.isError ||
    activityQuery.isError ||
    !statsQuery.data
  ) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">

        <AlertCircle
          size={40}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 font-semibold">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Please check your connection and try again.
        </p>

        <Button
          className="mt-5"
          onClick={() => {
            void statsQuery.refetch();
            void activityQuery.refetch();
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  const stats = statsQuery.data;

  return (
    <div className="space-y-7">

      {/* Welcome Section */}
      <div className="flex flex-wrap items-center justify-between gap-5">

        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome back,{" "}
            {user?.name.split(" ")[0]}!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your resume and career progress.
          </p>
        </div>

        <Link
          to="/dashboard/resumes/upload"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={19} />
          Upload Resume
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Resumes"
          value={stats.totalResumes}
          description="Uploaded documents"
          icon={Files}
          color="indigo"
        />

        <StatCard
          title="Total Analyses"
          value={stats.totalAnalyses}
          description="Completed AI analyses"
          icon={Sparkles}
          color="purple"
        />

        

        <StatCard
          title="Average Score"
          value={
            stats.averageScore === null
              ? "—"
              : `${stats.averageScore.toFixed(1)}/100`
          }
          description="ATS-style score"
          icon={ChartNoAxesCombined}
          color="green"
        />

        <StatCard
          title="Job Matches"
          value={stats.totalJobMatches}
          description="Job comparisons"
          icon={Target}
          color="amber"
        />
      </div>

      {/* Chart and Quick Actions */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <ScoreChart data={stats.scoreHistory} />
        <QuickActions />
      </div>

      {/* Recent Activities */}
      <RecentActivity
        activities={activityQuery.data ?? []}
      />
    </div>
  );
};

export default DashboardPage;