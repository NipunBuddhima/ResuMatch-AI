import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";

import {
  useNotifications,
  useUnreadNotificationCount,
  useNotificationActions,
} from "../../hooks/useNotifications";

import NotificationRows from "./NotificationRows";

const NotificationBell = () => {
  const [isOpen, setIsOpen] =
    useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  const countQuery =
    useUnreadNotificationCount();

  const notificationsQuery =
    useNotifications(
      {
        page: 1,
        limit: 5,
        status: "all",
      },
      isOpen
    );

  const {
    markRead,
    markAllRead,
  } = useNotificationActions();

  const unreadCount =
    countQuery.data?.count ?? 0;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(
          event.target
        )
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      {/* Bell button */}
      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        onClick={() =>
          setIsOpen((current) => !current)
        }
        className="relative rounded-full p-2.5 text-slate-600 transition hover:bg-slate-100"
      >
        <Bell size={23} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <section
          aria-label="Recent notifications"
          className="absolute right-0 top-full z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                Notifications
              </h2>

              <p className="text-xs text-slate-500">
                {unreadCount} unread
              </p>
            </div>

            <button
              type="button"
              disabled={
                unreadCount === 0 ||
                markAllRead.isPending
              }
              onClick={() =>
                markAllRead.mutate()
              }
              className="flex items-center gap-1 text-xs font-semibold text-primary-600 disabled:opacity-40"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notificationsQuery.isLoading && (
              <p className="p-6 text-center text-sm text-slate-500">
                Loading notifications...
              </p>
            )}

            {notificationsQuery.isError && (
              <p className="p-4 text-sm text-red-600">
                Unable to load notifications.
              </p>
            )}

            {notificationsQuery.data && (
              <NotificationRows
                items={
                  notificationsQuery.data.items
                }
                onRead={(id) =>
                  markRead.mutate(id)
                }
                onNavigate={() =>
                  setIsOpen(false)
                }
                disabled={
                  markRead.isPending ||
                  markAllRead.isPending
                }
              />
            )}

            {(markRead.isError ||
              markAllRead.isError) && (
              <p
                role="alert"
                className="p-4 text-sm text-red-600"
              >
                Unable to update notifications.
              </p>
            )}
          </div>

          <Link
            to="/dashboard/notifications"
            onClick={() => setIsOpen(false)}
            className="block border-t border-slate-100 p-4 text-center text-sm font-semibold text-primary-600 hover:bg-slate-50"
          >
            View all notifications
          </Link>
        </section>
      )}
    </div>
  );
};

export default NotificationBell;