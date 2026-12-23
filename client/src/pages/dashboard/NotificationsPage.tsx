import { useState } from "react";

import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useNotifications,
  useUnreadNotificationCount,
  useNotificationActions,
} from "../../hooks/useNotifications";

import NotificationRows from
  "../../components/notifications/NotificationRows";

const NotificationsPage = () => {
  const [page, setPage] = useState(1);

  const [status, setStatus] =
    useState<"all" | "unread">("all");

  const query = useNotifications({
    page,
    limit: 10,
    status,
  });

  const countQuery =
    useUnreadNotificationCount();

  const {
    markRead,
    markAllRead,
    remove,
  } = useNotificationActions();

  const unreadCount =
    countQuery.data?.count ?? 0;

  const pagination =
    query.data?.pagination;

  const isUpdating =
    markRead.isPending ||
    markAllRead.isPending ||
    remove.isPending;

  const handleDelete = (
    id: string
  ) => {
    if (
      !window.confirm(
        "Delete this notification?"
      )
    ) {
      return;
    }

    remove.mutate(id, {
      onSuccess: () => setPage(1),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary-600">
            <Bell size={20} />

            <span className="text-sm font-medium">
              Activity Center
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Stay updated with your account activity.
          </p>
        </div>

        <button
          type="button"
          disabled={
            unreadCount === 0 ||
            isUpdating
          }
          onClick={() => {
            markAllRead.mutate(undefined, {
              onSuccess: () => setPage(1),
            });
          }}
          className="flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          <CheckCheck size={18} />
          Mark all as read
        </button>
      </header>

      {/* Filters */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex gap-2">
            {(["all", "unread"] as const)
              .map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={status === item}
                  onClick={() => {
                    setStatus(item);
                    setPage(1);
                  }}
                  className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                    status === item
                      ? "bg-primary-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item}
                </button>
              ))}
          </div>

          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
            {unreadCount} unread
          </span>
        </div>

        {/* Error states */}
        {(markRead.isError ||
          markAllRead.isError ||
          remove.isError) && (
          <p
            role="alert"
            className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            Unable to update notifications.
          </p>
        )}

        {query.isLoading && (
          <p className="p-10 text-center text-slate-500">
            Loading notifications...
          </p>
        )}

        {query.isError && (
          <p className="p-6 text-center text-red-600">
            Unable to load notifications.
          </p>
        )}

        {query.data && (
          <NotificationRows
            items={query.data.items}
            onRead={(id) =>
              markRead.mutate(id, {
                onSuccess: () => {
                  if (status === "unread") {
                    setPage(1);
                  }
                },
              })
            }
            onDelete={handleDelete}
            disabled={isUpdating}
          />
        )}

        {/* Pagination */}
        {pagination && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-4">
            <p className="text-sm text-slate-500">
              {pagination.total} notifications
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() =>
                  setPage(page - 1)
                }
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm text-slate-600">
                Page {page} of{" "}
                {Math.max(
                  1,
                  pagination.totalPages
                )}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  page >= pagination.totalPages
                }
                onClick={() =>
                  setPage(page + 1)
                }
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default NotificationsPage;