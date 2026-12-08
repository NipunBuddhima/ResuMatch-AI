import {
  CheckCircle2,
  History,
} from "lucide-react";

import { Link } from "react-router-dom";

import EmptyState from "../ui/EmptyState";

import type {
  Activity,
} from "../../types/dashboard.types";

import {
  formatDate,
} from "../../utils/format";

interface RecentActivityProps {
  activities: Activity[];
}

const RecentActivity = ({
  activities,
}: RecentActivityProps) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold">
        Recent Activity
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Your latest account and resume activities.
      </p>

      {activities.length === 0 ? (
        <EmptyState
          icon={History}
          title="No recent activity"
          description="Your activities will appear here."
        />
      ) : (
        <div className="mt-5 divide-y">

          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex flex-wrap items-center gap-4 py-4"
            >
              <div className="rounded-full bg-green-50 p-3 text-green-600">
                <CheckCircle2 size={20} />
              </div>

              <div className="min-w-0 flex-1">
              {activity.href ? (
                  <Link
                    to={activity.href}
                    className="text-sm font-semibold text-primary-600 hover:underline"
                  >
                    {activity.title}
                  </Link>
                ) : (
                  <p className="text-sm font-semibold">
                    {activity.title}
                  </p>
                )}

                <p className="mt-1 break-words text-xs text-slate-500">
                  {activity.description}
                </p>
              </div>

              <span className="text-xs text-slate-400">
                {formatDate(activity.date)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentActivity;