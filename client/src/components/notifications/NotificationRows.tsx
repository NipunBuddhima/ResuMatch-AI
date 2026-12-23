import { Link } from "react-router-dom";

import {
  Files,
  Sparkles,
  Target,
  WandSparkles,
  Check,
  Trash2,
} from "lucide-react";

import type {
  NotificationItem,
} from "../../types/notification.types";

const notificationIcons = {
  resume_uploaded: Files,
  analysis_completed: Sparkles,
  job_match_completed: Target,
  resume_improvement_completed:
    WandSparkles,
};

interface NotificationRowsProps {
  items: NotificationItem[];
  onRead: (id: string) => void;
  onDelete?: (id: string) => void;
  onNavigate?: () => void;
  disabled?: boolean;
}

const NotificationRows = ({
  items,
  onRead,
  onDelete,
  onNavigate,
  disabled = false,
}: NotificationRowsProps) => {
  if (items.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="font-medium text-slate-700">
          No notifications
        </p>

        <p className="mt-1 text-sm text-slate-500">
          You're all caught up.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item) => {
        const Icon =
          notificationIcons[item.type];

        const unread =
          item.readAt === null;

        return (
          <article
            key={item.id}
            className={`flex items-start gap-3 p-4 ${
              unread
                ? "bg-primary-50"
                : "bg-white"
            }`}
          >
            <div className="shrink-0 rounded-xl bg-primary-100 p-2.5 text-primary-600">
              <Icon size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <Link
                to={item.link}
                onClick={() => {
                  if (unread) {
                    onRead(item.id);
                  }

                  onNavigate?.();
                }}
                className="block"
              >
                <p className="text-sm font-semibold text-slate-900 hover:text-primary-600">
                  {item.title}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {item.message}
                </p>
              </Link>

              <p className="mt-2 text-xs text-slate-400">
                {new Date(
                  item.createdAt
                ).toLocaleString()}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                {unread && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onRead(item.id)
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 disabled:opacity-50"
                  >
                    <Check size={14} />
                    Mark as read
                  </button>
                )}

                {onDelete && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onDelete(item.id)
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                )}
              </div>
            </div>

            {unread && (
              <span
                aria-label="Unread"
                className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary-600"
              />
            )}
          </article>
        );
      })}
    </div>
  );
};

export default NotificationRows;