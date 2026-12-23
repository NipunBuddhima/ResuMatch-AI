import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  LockKeyhole,
  ShieldCheck,
  Loader2,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

import userService from "../../services/user.service";

import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from "../../schemas/user.schema";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

import { setSession } from "../../api/axios";

import NotificationPreferences from
  "../../components/notifications/NotificationPreferences";

const SettingsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (
    data: ChangePasswordFormData
  ) => {
    setApiError("");

    try {
      await userService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      setSession(null);

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Password updated successfully. Please sign in again.",
        },
      });
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Account Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your account preferences and security.
        </p>
      </div>

      {/* Account Details */}
      <section className="rounded-xl border bg-white p-6">

        <h2 className="text-lg font-semibold">
          Account Information
        </h2>

        <div className="mt-5 divide-y">

          <div className="flex flex-wrap justify-between gap-2 py-4">
            <span className="text-sm text-slate-500">
              Email address
            </span>

            <span className="break-all text-sm font-medium">
              {user?.email}
            </span>
          </div>

          <div className="flex justify-between gap-2 py-4">

            <span className="text-sm text-slate-500">
              Account type
            </span>

            <span className="text-sm font-medium capitalize">
              {user?.role}
            </span>
          </div>

          <div className="flex justify-between gap-2 py-4">

            <span className="text-sm text-slate-500">
              Email verification
            </span>

            <span className="flex items-center gap-2 text-sm font-medium">
              {user?.isEmailVerified ? (
                <>
                  <ShieldCheck
                    size={17}
                    className="text-green-600"
                  />

                  <span className="text-green-600">
                    Verified
                  </span>
                </>
              ) : (
                "Not verified"
              )}
            </span>
          </div>
        </div>
      </section>

      {/* Change Password */}
      <section className="rounded-xl border bg-white p-6">

        <div className="flex items-center gap-3">
          <LockKeyhole
            size={23}
            className="text-primary-600"
          />

          <h2 className="text-lg font-semibold">
            Change Password
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Keep your account secure with a strong password.
        </p>

        {apiError && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {apiError}
          </p>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-5"
          noValidate
        >
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            {...register("currentPassword")}
            error={errors.currentPassword?.message}
          />

          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            {...register("newPassword")}
            error={errors.newPassword?.message}
          />

          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
          />

          <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">

            <AlertTriangle
              size={20}
              className="shrink-0"
            />

            Changing your password will sign you out
            of all devices. You will need to log in again.
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              )}

              {isSubmitting
                ? "Updating..."
                : "Update Password"}
            </Button>
          </div>
        </form>
      </section>

      <NotificationPreferences />
    </div>
  );
};

export default SettingsPage;