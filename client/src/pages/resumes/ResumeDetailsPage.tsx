import { useState } from "react";

import {
  Link,
  useParams,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ArrowLeft,
  FileText,
  CheckCircle2,
  Sparkles,
  Trash2,
  Loader2,
  Download,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import resumeService from "../../services/resume.service";

import ExtractedTextPreview from "../../components/resume/ExtractedTextPreview";

import Button from "../../components/ui/Button";
import PageLoader from "../../components/ui/PageLoader";

import {
  formatDate,
  formatFileSize,
} from "../../utils/format";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const ResumeDetailsPage = () => {
  const { id } = useParams<{
    id: string;
  }>();

  const { user } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  const [downloading, setDownloading] =
  useState(false);

  const [downloadError, setDownloadError] =
  useState("");

  const resumeQuery = useQuery({
    queryKey: ["resume", user?.id, id],

    queryFn: () =>
      resumeService.getResumeById(id!),

    enabled: Boolean(id && user?.id),

    gcTime: 0,
    staleTime: 0,
  });

  const handleDownload = async () => {
  const resume = resumeQuery.data;

  if (!resume || downloading) return;

  setDownloading(true);
  setDownloadError("");

  try {
    await resumeService.downloadResume(
      resume.id,
      resume.originalName
    );
  } catch (err) {
    setDownloadError(getErrorMessage(err));
  } finally {
    setDownloading(false);
  }
};

  const handleDelete = async () => {
    if (!id || deleting) return;

    const confirmed = window.confirm(
  "Are you sure you want to delete this resume? All associated AI analyses and job match reports will also be deleted.."
);

    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await resumeService.deleteResume(id);

      void queryClient.invalidateQueries({
        queryKey: ["resumes", user?.id],
      });

      void queryClient.invalidateQueries({
        queryKey: ["dashboard", user?.id],
      });

      queryClient.removeQueries({
        queryKey: [
          "analysis",
          user?.id,
          id,
        ],
      });

      void queryClient.invalidateQueries({
        queryKey: ["job-matches", user?.id],
      });

      void queryClient.invalidateQueries({
        queryKey: ["analysis-history", user?.id],
      });

      navigate("/dashboard/resumes", {
        replace: true,
      });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (!id) {
    return <p>Invalid resume ID.</p>;
  }

  if (resumeQuery.isPending) {
    return <PageLoader />;
  }

  if (
    resumeQuery.isError ||
    !resumeQuery.data
  ) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">

        <h2 className="text-lg font-semibold">
          Unable to load resume
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {getErrorMessage(resumeQuery.error)}
        </p>

        <Button
          className="mt-5"
          onClick={() => {
            void resumeQuery.refetch();
          }}
        >
          Try Again
        </Button>

        <Link
          to="/dashboard"
          className="mt-4 block text-sm text-primary-600"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const resume = resumeQuery.data;

  const stats = [
    {
      label: "File Size",
      value: formatFileSize(resume.fileSize),
    },

    {
      label: "Pages",
      value: resume.pageCount,
    },

    {
      label: "Word Count",
      value: resume.wordCount,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <Link
        to="/dashboard/resumes"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600"
      >
        <ArrowLeft size={17} />
        Back to Resumes
      </Link>

      <div>
        <h1 className="text-3xl font-bold">
          Resume Details
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Review your uploaded resume and extracted text.
        </p>
      </div>

      {location.state?.uploaded && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4"
        >
          <CheckCircle2
            size={24}
            className="shrink-0 text-green-600"
          />

          <div>
            <h3 className="font-semibold text-green-700">
              Resume processed successfully!
            </h3>

            <p className="mt-1 text-sm text-green-600">
              Your resume is ready for analysis.
            </p>
          </div>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex flex-wrap items-center gap-4">

          <div className="rounded-xl bg-red-50 p-4 text-red-600">
            <FileText size={32} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-lg font-bold">
              {resume.originalName}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Uploaded on{" "}
              {formatDate(resume.createdAt)}
            </p>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
            Parsed
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">

          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-slate-50 p-4"
            >
              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <h3 className="mt-2 text-xl font-bold">
                {stat.value}
              </h3>
            </div>
          ))}
        </div>
      </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">

  <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
      <h2 className="text-lg font-semibold">
        Original PDF
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Download your original resume document.
      </p>
    </div>

    <Button
      variant="outline"
      disabled={downloading || deleting}
      onClick={handleDownload}
    >
      {downloading ? (
        <Loader2
          size={18}
          className="animate-spin"
        />
      ) : (
        <Download size={18} />
      )}

      {downloading
        ? "Downloading..."
        : "Download PDF"}
    </Button>
  </div>

  {downloadError && (
    <p
      role="alert"
      className="mt-4 text-sm text-red-600"
    >
      {downloadError}
    </p>
  )}
</section>




      <ExtractedTextPreview
        key={resume.id}
        text={resume.extractedText}
      />

      <section className="flex flex-wrap items-center gap-4 rounded-xl border border-primary-100 bg-primary-50 p-6">

        <Sparkles
          size={30}
          className="text-primary-600"
        />

        <div className="flex-1">
          <h2 className="font-semibold text-primary-700">
            AI Resume Analysis
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Get AI-powered strengths, skills,
            weaknesses and personalized
            improvement suggestions.
          </p>
        </div>

      <Link
        to={`/dashboard/analysis?resumeId=${resume.id}`}
        className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
      >
        <Sparkles size={18} />

        Analyze Resume
      </Link>

      <Link
        to={`/dashboard/job-matching?resumeId=${resume.id}`}
        className="inline-flex items-center rounded-lg border border-primary-600 px-4 py-2 text-sm font-semibold text-primary-600 transition hover:bg-primary-50"
      >
        Match with Job
      </Link>

      <Link
  to="/dashboard/resume-improvement"
  className="inline-flex items-center rounded-lg border border-primary-600 px-4 py-2 text-sm font-semibold text-primary-600 transition hover:bg-primary-50"
>
  Improve Resume Content
</Link>
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-6">

        <h2 className="font-semibold text-red-700">
          Delete Resume
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Remove this resume and its extracted text
          from your account.
        </p>

        {deleteError && (
          <p
            role="alert"
            className="mt-3 text-sm text-red-600"
          >
            {deleteError}
          </p>
        )}

        <Button
          variant="outline"
          className="mt-4 border-red-300 text-red-600 hover:bg-red-50"
          disabled={deleting || downloading}
          onClick={handleDelete}
        >
          {deleting ? (
            <Loader2
              size={17}
              className="animate-spin"
            />
          ) : (
            <Trash2 size={17} />
          )}

          {deleting
            ? "Deleting..."
            : "Delete Resume"}
        </Button>
      </section>
    </div>
  );
};

export default ResumeDetailsPage;