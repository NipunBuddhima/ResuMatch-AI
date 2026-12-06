import {
  useState,
} from "react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  ShieldCheck,
  Save,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import userService from "../../services/user.service";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import PageLoader from "../../components/ui/PageLoader";

import {
  profileSchema,
  type ProfileFormData,
} from "../../schemas/user.schema";

import type {
  UserProfile,
} from "../../types/user.types";

import {
  getInitials,
  formatDate,
} from "../../utils/format";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const ProfileForm = ({
  profile,
}: {
  profile: UserProfile;
}) => {
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [apiError, setApiError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isDirty,
    },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),

    defaultValues: {
      name: profile.name,
      jobTitle: profile.jobTitle,
      location: profile.location,
      bio: profile.bio,
    },
  });

  const mutation = useMutation({
    mutationFn: userService.updateProfile,

    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(
        ["profile", profile.id],
        updatedProfile
      );

      updateUser(updatedProfile);

      reset({
        name: updatedProfile.name,
        jobTitle: updatedProfile.jobTitle,
        location: updatedProfile.location,
        bio: updatedProfile.bio,
      });

      setMessage("Profile updated successfully.");
    },

    onError: (error) => {
      setApiError(getErrorMessage(error));
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    setMessage("");
    setApiError("");

    mutation.mutate(data);
  };

  return (
    <div className="space-y-6">

      {/* Profile Summary */}
      <div className="flex flex-wrap items-center gap-5 rounded-xl border bg-white p-6">

        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
          {getInitials(profile.name)}
        </div>

        <div className="min-w-0 flex-1">

          <h2 className="break-words text-xl font-bold">
            {profile.name}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {profile.jobTitle || "Add your job title"}
          </p>

          {profile.isEmailVerified && (
            <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
              <ShieldCheck size={16} />
              Email verified
            </div>
          )}

          <p className="mt-2 text-xs text-slate-400">
            Member since {formatDate(profile.createdAt)}
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <section className="rounded-xl border bg-white p-6">

        <h2 className="text-lg font-semibold">
          Personal Information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Update your personal and professional details.
        </p>

        {message && (
          <p
            role="status"
            className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            {message}
          </p>
        )}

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
          className="mt-6 space-y-6"
        >
          <fieldset
            disabled={mutation.isPending}
            className="space-y-6"
          >
            <div className="grid gap-5 md:grid-cols-2">

              <Input
                label="Full name"
                {...register("name")}
                error={errors.name?.message}
              />

              <div>
                <Input
                  label="Email address"
                  value={profile.email}
                  disabled
                  readOnly
                />

                <p className="mt-1 text-xs text-slate-400">
                  Email address cannot be changed here.
                </p>
              </div>

              <Input
                label="Job title"
                placeholder="Software Engineer"
                {...register("jobTitle")}
                error={errors.jobTitle?.message}
              />

              <Input
                label="Location"
                placeholder="Sri Lanka"
                {...register("location")}
                error={errors.location?.message}
              />
            </div>

            <div>
              <label
                htmlFor="bio"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Professional bio
              </label>

              <textarea
                id="bio"
                rows={5}
                maxLength={500}
                placeholder="Tell us a little about yourself..."
                {...register("bio")}
                className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-primary-500"
              />

              {errors.bio && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.bio.message}
                </p>
              )}

              <p className="mt-1 text-xs text-slate-400">
                Maximum 500 characters.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t pt-5">

              <Button
                variant="outline"
                disabled={!isDirty || mutation.isPending}
                onClick={() => {
                  reset();
                  setMessage("");
                  setApiError("");
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={!isDirty || mutation.isPending}
              >
                {mutation.isPending ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={18} />
                )}

                {mutation.isPending
                  ? "Saving..."
                  : "Save Changes"}
              </Button>
            </div>
          </fieldset>
        </form>
      </section>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = useAuth();

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: userService.getProfile,
    enabled: Boolean(user?.id),
  });

  if (profileQuery.isPending) {
    return <PageLoader />;
  }

  if (
    profileQuery.isError ||
    !profileQuery.data
  ) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <p className="text-red-600">
          Unable to load your profile.
        </p>

        <Button
          className="mt-4"
          onClick={() => {
            void profileQuery.refetch();
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information.
        </p>
      </div>

      <ProfileForm
        key={profileQuery.data.id}
        profile={profileQuery.data}
      />
    </div>
  );
};

export default ProfilePage;