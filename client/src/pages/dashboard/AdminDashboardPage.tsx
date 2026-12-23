import { useState } from "react";
import type { ReactNode } from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";

import {
  ShieldCheck,
  Users,
  UserCheck,
  UserX,
  Files,
  Sparkles,
  Target,
  ChartNoAxesColumn,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import {
  getAdminDashboard,
  getAdminUsers,
  updateAdminUserStatus,
  getAdminAnalyses,
  getAdminAuditLogs,
} from "../../services/admin.service";

import type {
  AdminUser,
  AdminUsersParams,
  AdminPagination,
} from "../../types/admin.types";

type AdminTab =
  | "overview"
  | "users"
  | "analyses"
  | "audit";

const tabs: {
  id: AdminTab;
  label: string;
}[] = [
  {
    id: "overview",
    label: "Overview",
  },
  {
    id: "users",
    label: "Users",
  },
  {
    id: "analyses",
    label: "Analyses",
  },
  {
    id: "audit",
    label: "Audit Logs",
  },
];

const formatDate = (date: string) =>
  new Date(date).toLocaleString();

const formatNumber = (
  value: number | null
) =>
  value === null
    ? "N/A"
    : value.toLocaleString();

const getErrorMessage = (
  error: unknown
) => {
  if (
    isAxiosError<{ message?: string }>(
      error
    )
  ) {
    return (
      error.response?.data?.message ??
      "Unable to complete the request."
    );
  }

  return "Something went wrong. Please try again.";
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
}

const AdminStatCard = ({
  label,
  value,
  icon,
}: StatCardProps) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">
        {label}
      </p>

      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
        {icon}
      </div>
    </div>

    <p className="mt-4 text-3xl font-bold text-slate-900">
      {value}
    </p>
  </div>
);

const StatusBadge = ({
  active,
}: {
  active: boolean;
}) => (
  <span
    className={
      active
        ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
        : "rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
    }
  >
    {active ? "Active" : "Suspended"}
  </span>
);

interface PaginationProps {
  pagination: AdminPagination;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  pagination,
  onPageChange,
}: PaginationProps) => {
  const {
    page,
    totalPages,
    total,
  } = pagination;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-4">
      <p className="text-sm text-slate-500">
        {total} records
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() =>
            onPageChange(page - 1)
          }
          className="rounded-lg border p-2 disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-sm text-slate-600">
          Page {page} of{" "}
          {Math.max(1, totalPages)}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() =>
            onPageChange(page + 1)
          }
          className="rounded-lg border p-2 disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

interface DataTableProps {
  columns: string[];

  rows: {
    id: string;
    cells: ReactNode[];
  }[];

  emptyMessage: string;
}

const DataTable = ({
  columns,
  rows,
  emptyMessage,
}: DataTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="border-b border-slate-200 bg-slate-50">
        <tr>
          {columns.map((column) => (
            <th
              key={column}
              className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100">
        {rows.map((row) => (
          <tr
            key={row.id}
            className="hover:bg-slate-50"
          >
            {row.cells.map((cell, index) => (
              <td
                key={columns[index]}
                className="px-5 py-4 text-slate-700"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}

        {rows.length === 0 && (
          <tr>
            <td
              colSpan={columns.length}
              className="p-10 text-center text-slate-500"
            >
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

const ErrorBanner = ({
  error,
}: {
  error: unknown;
}) => (
  <div
    role="alert"
    className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
  >
    {getErrorMessage(error)}
  </div>
);

const LoadingState = () => (
  <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
    Loading data...
  </div>
);

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const userId = user?.id;

  const queryClient = useQueryClient();

  const [tab, setTab] =
    useState<AdminTab>("overview");

  const [usersPage, setUsersPage] =
    useState(1);

  const [analysesPage, setAnalysesPage] =
    useState(1);

  const [auditPage, setAuditPage] =
    useState(1);

  const [searchDraft, setSearchDraft] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState<AdminUsersParams["status"]>(
      "all"
    );

  const userParams: AdminUsersParams = {
    page: usersPage,
    limit: 10,
    search,
    status,
  };

  const dashboardQuery = useQuery({
    queryKey: [
      "admin",
      userId,
      "dashboard",
    ],

    queryFn: getAdminDashboard,

    enabled:
      Boolean(userId) &&
      tab === "overview",

    retry: false,
  });

  const usersQuery = useQuery({
    queryKey: [
      "admin",
      userId,
      "users",
      userParams,
    ],

    queryFn: () =>
      getAdminUsers(userParams),

    enabled:
      Boolean(userId) &&
      tab === "users",

    retry: false,
  });

  const analysesQuery = useQuery({
    queryKey: [
      "admin",
      userId,
      "analyses",
      analysesPage,
    ],

    queryFn: () =>
      getAdminAnalyses(analysesPage),

    enabled:
      Boolean(userId) &&
      tab === "analyses",

    retry: false,
  });

  const auditQuery = useQuery({
    queryKey: [
      "admin",
      userId,
      "audit",
      auditPage,
    ],

    queryFn: () =>
      getAdminAuditLogs(auditPage),

    enabled:
      Boolean(userId) &&
      tab === "audit",

    retry: false,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) =>
      updateAdminUserStatus(
        id,
        isActive
      ),

    onSuccess: async () => {
      setUsersPage(1);
      setAuditPage(1);

      await queryClient.invalidateQueries({
        queryKey: [
          "admin",
          userId,
        ],
      });
    },
  });

  const handleStatusChange = (
    target: AdminUser
  ) => {
    const action = target.isActive
      ? "suspend"
      : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${target.name}'s account?`
    );

    if (!confirmed) {
      return;
    }

    statusMutation.mutate({
      id: target.id,

      isActive: !target.isActive,
    });
  };

  const stats = dashboardQuery.data;

  const maxUsage = Math.max(
    1,
    ...(stats?.aiUsage.map(
      (usage) => usage.count
    ) ?? [])
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <ShieldCheck size={20} />
            Administration
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage users and monitor system activity.
          </p>
        </div>
      </header>

      {/* Navigation */}
      <nav
        aria-label="Admin sections"
        className="flex flex-wrap gap-2 rounded-xl border bg-white p-2"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === item.id
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Overview */}
      {tab === "overview" && (
        <>
          {dashboardQuery.isLoading && (
            <LoadingState />
          )}

          {dashboardQuery.isError && (
            <ErrorBanner
              error={dashboardQuery.error}
            />
          )}

          {stats && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AdminStatCard
                  label="Total Users"
                  value={stats.totalUsers}
                  icon={<Users size={21} />}
                />

                <AdminStatCard
                  label="Active Accounts"
                  value={stats.activeUsers}
                  icon={<UserCheck size={21} />}
                />

                <AdminStatCard
                  label="Suspended Accounts"
                  value={stats.suspendedUsers}
                  icon={<UserX size={21} />}
                />

                <AdminStatCard
                  label="Total Resumes"
                  value={stats.totalResumes}
                  icon={<Files size={21} />}
                />

                <AdminStatCard
                  label="AI Analyses"
                  value={stats.totalAnalyses}
                  icon={<Sparkles size={21} />}
                />

                <AdminStatCard
                  label="Job Matches"
                  value={stats.totalJobMatches}
                  icon={<Target size={21} />}
                />

                <AdminStatCard
                  label="Average ATS Score"
                  value={
                    stats.averageScore === null
                      ? "N/A"
                      : `${stats.averageScore}%`
                  }
                  icon={
                    <ChartNoAxesColumn size={21} />
                  }
                />
              </div>

              {/* AI Usage */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">
                  AI Usage by Model
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Completed resume analyses stored in the system.
                </p>

                <div className="mt-6 space-y-6">
                  {stats.aiUsage.map((usage) => (
                    <div
                      key={`${usage.provider}:${usage.model}`}
                      className="space-y-2"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="font-medium text-slate-800">
                            {usage.model}
                          </p>

                          <p className="text-xs text-slate-500">
                            {usage.provider}
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-slate-700">
                          {usage.count} analyses
                        </p>
                      </div>

                      <div className="h-3 rounded-full bg-slate-100">
                        <div
                          className="h-3 rounded-full bg-indigo-500"
                          style={{
                            width: `${
                              (usage.count /
                                maxUsage) *
                              100
                            }%`,
                          }}
                        />
                      </div>

                      <p className="text-xs text-slate-500">
                        Recorded tokens:{" "}
                        {formatNumber(
                          usage.totalTokens
                        )}
                        {" · "}
                        Usage available for{" "}
                        {usage.reportsWithUsage}/
                        {usage.count} reports
                      </p>
                    </div>
                  ))}

                  {stats.aiUsage.length === 0 && (
                    <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                      No AI usage records available.
                    </p>
                  )}
                </div>
              </section>
            </>
          )}
        </>
      )}

      {/* Users */}
      {tab === "users" && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5">
            <h2 className="text-lg font-semibold text-slate-900">
              User Management
            </h2>

            <form
              onSubmit={(event) => {
                event.preventDefault();

                setUsersPage(1);
                setSearch(searchDraft.trim());
              }}
              className="mt-4 flex flex-wrap gap-3"
            >
              <div className="relative min-w-52 flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  type="search"
                  aria-label="Search users"
                  value={searchDraft}
                  maxLength={100}
                  onChange={(event) =>
                    setSearchDraft(
                      event.target.value
                    )
                  }
                  placeholder="Search by name or email"
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
              >
                Search
              </button>

              <select
                aria-label="Filter by account status"
                value={status}
                onChange={(event) => {
                  setStatus(
                    event.target.value as
                      AdminUsersParams["status"]
                  );

                  setUsersPage(1);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
              >
                <option value="all">
                  All statuses
                </option>

                <option value="active">
                  Active
                </option>

                <option value="suspended">
                  Suspended
                </option>
              </select>
            </form>
          </div>

          {statusMutation.isError && (
            <div className="px-5">
              <ErrorBanner
                error={statusMutation.error}
              />
            </div>
          )}

          {statusMutation.isSuccess && (
            <div
              role="status"
              className="mx-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              {statusMutation.data.changed
                ? "Account status updated successfully."
                : "Account status is unchanged."}
            </div>
          )}

          {usersQuery.isLoading && (
            <LoadingState />
          )}

          {usersQuery.isError && (
            <ErrorBanner
              error={usersQuery.error}
            />
          )}

          {usersQuery.data && (
            <>
              <DataTable
                columns={[
                  "User",
                  "Role",
                  "Verified",
                  "Status",
                  "Joined",
                  "Action",
                ]}
                rows={usersQuery.data.items.map(
                  (item) => ({
                    id: item.id,

                    cells: [
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {item.email}
                        </p>
                      </div>,

                      <span className="capitalize">
                        {item.role}
                      </span>,

                      item.isEmailVerified
                        ? "Yes"
                        : "No",

                      <StatusBadge
                        active={item.isActive}
                      />,

                      formatDate(item.createdAt),

                      item.role === "admin" ? (
                        <span className="text-xs text-slate-400">
                          Protected
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            statusMutation.isPending
                          }
                          onClick={() =>
                            handleStatusChange(item)
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                            item.isActive
                              ? "bg-red-50 text-red-700 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {item.isActive
                            ? "Suspend"
                            : "Reactivate"}
                        </button>
                      ),
                    ],
                  })
                )}
                emptyMessage="No users found."
              />

              <Pagination
                pagination={
                  usersQuery.data.pagination
                }
                onPageChange={setUsersPage}
              />
            </>
          )}
        </section>
      )}

      {/* Analyses */}
      {tab === "analyses" && (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Analysis Reports
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Completed reports and AI processing metadata.
            </p>
          </div>

          {analysesQuery.isLoading && (
            <LoadingState />
          )}

          {analysesQuery.isError && (
            <ErrorBanner
              error={analysesQuery.error}
            />
          )}

          {analysesQuery.data && (
            <>
              <DataTable
                columns={[
                  "User ID",
                  "Provider",
                  "Model",
                  "ATS Score",
                  "Tokens",
                  "Data Mode",
                  "Created",
                ]}
                rows={analysesQuery.data.items.map(
                  (item) => ({
                    id: item.id,

                    cells: [
                      <span
                        title={item.userId}
                        className="font-mono text-xs"
                      >
                        {item.userId.slice(-10)}
                      </span>,

                      item.provider,
                      item.model,

                      item.overallScore === null
                        ? "N/A"
                        : `${item.overallScore}%`,

                      formatNumber(
                        item.totalTokens
                      ),

                      item.dataMode,

                      formatDate(item.createdAt),
                    ],
                  })
                )}
                emptyMessage="No completed analysis reports."
              />

              <Pagination
                pagination={
                  analysesQuery.data.pagination
                }
                onPageChange={setAnalysesPage}
              />
            </>
          )}
        </section>
      )}

      {/* Audit Logs */}
      {tab === "audit" && (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Admin Audit Logs
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Account status changes made by administrators.
            </p>
          </div>

          {auditQuery.isLoading && (
            <LoadingState />
          )}

          {auditQuery.isError && (
            <ErrorBanner
              error={auditQuery.error}
            />
          )}

          {auditQuery.data && (
            <>
              <DataTable
                columns={[
                  "Admin ID",
                  "Target User ID",
                  "Action",
                  "Previous Status",
                  "New Status",
                  "Date",
                ]}
                rows={auditQuery.data.items.map(
                  (item) => ({
                    id: item.id,

                    cells: [
                      <span
                        title={item.actorId}
                        className="font-mono text-xs"
                      >
                        {item.actorId.slice(-10)}
                      </span>,

                      <span
                        title={item.targetUserId}
                        className="font-mono text-xs"
                      >
                        {item.targetUserId.slice(-10)}
                      </span>,

                      <span className="text-xs font-semibold text-indigo-600">
                        {item.action.replaceAll(
                          "_",
                          " "
                        )}
                      </span>,

                      <StatusBadge
                        active={
                          item.previousIsActive
                        }
                      />,

                      <StatusBadge
                        active={
                          item.nextIsActive
                        }
                      />,

                      formatDate(item.createdAt),
                    ],
                  })
                )}
                emptyMessage="No admin actions recorded yet."
              />

              <Pagination
                pagination={
                  auditQuery.data.pagination
                }
                onPageChange={setAuditPage}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
};

export default AdminDashboardPage;