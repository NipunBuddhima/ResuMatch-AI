import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { Mail } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../services/notification.service";

const NotificationPreferences = () => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  const queryKey = [
    "notifications",
    user?.id,
    "preferences",
  ];

  const preferencesQuery = useQuery({
    queryKey,
    queryFn: getNotificationPreferences,
    enabled: Boolean(user?.id),
    retry: false,
  });

  const preferenceMutation = useMutation({
    mutationFn:
      updateNotificationPreferences,

    onSuccess: (data) => {
      queryClient.setQueryData(
        queryKey,
        data
      );
    },
  });

  const enabled =
    preferencesQuery.data
      ?.emailNotificationsEnabled ?? false;

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
          <Mail size={22} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">
            Notification Preferences
          </h2>

          <p className="text-sm text-slate-500">
            Manage your activity emails.
          </p>
        </div>
      </div>

      {preferencesQuery.isLoading && (
        <p className="text-sm text-slate-500">
          Loading preferences...
        </p>
      )}

      {preferencesQuery.isError && (
        <p className="text-sm text-red-600">
          Unable to load preferences.
        </p>
      )}

      {preferencesQuery.data && (
        <label className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
          <div>
            <p className="font-medium text-slate-800">
              Email notifications
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Receive updates when your resume
              uploads and AI reports are completed.
            </p>
          </div>

          <input
            type="checkbox"
            checked={enabled}
            disabled={
              preferenceMutation.isPending
            }
            onChange={(event) =>
              preferenceMutation.mutate(
                event.target.checked
              )
            }
            className="h-5 w-5 shrink-0 accent-primary-600"
          />
        </label>
      )}

      <p className="text-xs text-slate-500">
        Security and password reset emails
        are managed separately.
      </p>

      {preferenceMutation.isSuccess && (
        <p
          role="status"
          className="text-sm text-emerald-600"
        >
          Preferences saved successfully.
        </p>
      )}

      {preferenceMutation.isError && (
        <p
          role="alert"
          className="text-sm text-red-600"
        >
          Unable to save your preferences.
        </p>
      )}
    </section>
  );
};

export default NotificationPreferences;