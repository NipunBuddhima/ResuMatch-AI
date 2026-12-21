import { useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Sparkles,
  FileText,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import {
  getSession,
} from "../../api/axios";

import resumeService from
  "../../services/resume.service";

import analysisService from
  "../../services/analysis.service";

import AnalysisResults from
  "../../components/analysis/AnalysisResults";

import AnalysisLoading from
  "../../components/analysis/AnalysisLoading";

import ResumePagination from
  "../../components/resume/ResumePagination";

import Button from
  "../../components/ui/Button";

import PageLoader from
  "../../components/ui/PageLoader";

import EmptyState from
  "../../components/ui/EmptyState";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

import {
  formatFileSize,
} from "../../utils/format";

interface AnalysisWorkspaceProps {
  resumeId: string;
  userId: string;

  onProcessingChange: (
    processing: boolean
  ) => void;
}

const AnalysisWorkspace = ({
  resumeId,
  userId,
  onProcessingChange,
}: AnalysisWorkspaceProps) => {
  const queryClient = useQueryClient();

  const [consent, setConsent] =
    useState(false);

  const [synthetic, setSynthetic] =
    useState(false);

  const queryKey = [
    "analysis",
    userId,
    resumeId,
  ];

  const analysisQuery = useQuery({
    queryKey,

    queryFn: () =>
      analysisService.getAnalysisByResume(
        resumeId
      ),

    staleTime: 0,

    gcTime: 0,
  });

  const mutation = useMutation({
    mutationFn: () =>
      analysisService.analyzeResume(
        resumeId,
        {
          consent,
          synthetic,
        }
      ),

    retry: false,

    onSuccess: (analysis) => {
      // Avoid restoring another account's
      // cache after logout.
      if (
        getSession()?.user.id !== userId
      ) {
        return;
      }

      queryClient.setQueryData(
        queryKey,
        analysis
      );

      void queryClient.invalidateQueries({
        queryKey: [
          "dashboard",
          userId,
        ],
      });

      void queryClient.invalidateQueries({
  queryKey: ["analysis-history", userId],
});
    },

    onSettled: () => {
      onProcessingChange(false);
    },
  });

  if (mutation.isPending) {
    return <AnalysisLoading />;
  }

  if (analysisQuery.isPending) {
    return <PageLoader />;
  }

  if (analysisQuery.isError) {
    return (
      <section className="rounded-xl border bg-white p-8 text-center">

        <AlertCircle
          size={36}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 font-semibold">
          Unable to load analysis
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {getErrorMessage(
            analysisQuery.error
          )}
        </p>

        <Button
          className="mt-5"
          onClick={() => {
            void analysisQuery.refetch();
          }}
        >
          Try Again
        </Button>
      </section>
    );
  }

  if (analysisQuery.data) {
    return (
      <AnalysisResults
        analysis={analysisQuery.data}
      />
    );
  }

  return (
    <section className="space-y-5 rounded-xl border bg-white p-6">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
          <ShieldCheck size={26} />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            Ready to analyze
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review the AI processing information.
          </p>
        </div>
      </div>

      <Link
        to={`/dashboard/resumes/${resumeId}`}
        className="text-sm font-medium text-primary-600 hover:underline"
      >
        View selected resume and extracted text
      </Link>

      <div className="space-y-3 rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">

        <p>
          Your extracted resume text will be
          sent to Google Gemini for analysis.
        </p>

        <p>
          The original PDF file will not be
          sent to the AI provider.
        </p>

        <p>
          Only fictional resumes without personal
          or confidential information are permitted
          in development mode.
        </p>

        <a
          href="https://ai.google.dev/gemini-api/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary-600 hover:underline"
        >
          Google Gemini API data terms
        </a>
      </div>

      <label className="flex items-start gap-3 text-sm text-slate-700">

        <input
          type="checkbox"
          checked={consent}
          onChange={(event) =>
            setConsent(event.target.checked)
          }
          className="mt-1 h-4 w-4 shrink-0 accent-primary-600"
        />

        I consent to sending my extracted resume
        text to Google Gemini for AI analysis.
      </label>

      <label className="flex items-start gap-3 text-sm text-slate-700">

        <input
          type="checkbox"
          checked={synthetic}
          onChange={(event) =>
            setSynthetic(event.target.checked)
          }
          className="mt-1 h-4 w-4 shrink-0 accent-primary-600"
        />

        This is a fictional test resume that
        contains no real personal or confidential
        information.
      </label>

      {mutation.isError && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-600"
        >
          {getErrorMessage(mutation.error)}
        </div>
      )}

      <Button
        size="lg"
        className="w-full"
        disabled={!consent}
        onClick={() => {
          if (!consent) return;

          onProcessingChange(true);

          mutation.mutate();
        }}
      >
        <Sparkles size={20} />

        Analyze Resume with AI
      </Button>
    </section>
  );
};

const AIAnalysisPage = () => {
  const { user } = useAuth();

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  const resumeId =
    searchParams.get("resumeId") ?? "";

  const [page, setPage] =
    useState(1);

  const [processing, setProcessing] =
    useState(false);

  const resumesQuery = useQuery({
    queryKey: [
      "resumes",
      user?.id,
      {
        page,
        limit: 6,
        search: "",
        sort: "newest",
        pages: "all",
      },
    ],

    queryFn: () =>
      resumeService.getAllResumes({
        page,
        limit: 6,
        search: "",
        sort: "newest",
        pages: "all",
      }),

    enabled: Boolean(user?.id),
  });

  const handleSelect = (
    selectedId: string
  ) => {
    if (processing) return;

    setSearchParams({
      resumeId: selectedId,
    });
  };

  const selectedResume =
    resumesQuery.data?.resumes.find(
      (resume) => resume.id === resumeId
    );

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Page heading */}
      <div className="flex items-start gap-4">

        <div className="rounded-xl bg-primary-100 p-3 text-primary-600">
          <Sparkles size={30} />
        </div>

        <div>
          <h1 className="text-3xl font-bold">
            AI Resume Analysis
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Get intelligent feedback and improve
            your professional resume.
          </p>
        </div>
      </div>

      {/* Resume selector */}
      <section className="rounded-xl border bg-white p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="font-semibold">
              Select a Resume
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose a previously uploaded document.
            </p>
          </div>

          <Link
            to="/dashboard/resumes/upload"
            className="text-sm font-medium text-primary-600"
          >
            Upload New Resume
          </Link>
        </div>

        {resumesQuery.isPending ? (
          <PageLoader />
        ) : resumesQuery.isError ? (
          <div className="py-8 text-center">

            <p className="text-sm text-red-600">
              Unable to load resumes.
            </p>

            <Button
              className="mt-3"
              onClick={() => {
                void resumesQuery.refetch();
              }}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <>
            {resumesQuery.data
              ?.resumes.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No resumes uploaded"
                description="Upload a PDF resume before starting an AI analysis."
              />
            ) : (
              <div className="mt-5 grid gap-3 md:grid-cols-2">

                {resumesQuery.data?.resumes.map(
                  (resume) => (
                    <button
                      key={resume.id}
                      type="button"
                      disabled={processing}
                      aria-pressed={
                        resumeId === resume.id
                      }
                      onClick={() =>
                        handleSelect(resume.id)
                      }
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 text-left transition-colors disabled:opacity-60 ${
                        resumeId === resume.id
                          ? "border-primary-500 bg-primary-50"
                          : "border-slate-200 hover:border-primary-300"
                      }`}
                    >
                      <FileText
                        size={26}
                        className="shrink-0 text-red-500"
                      />

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-semibold">
                          {resume.originalName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatFileSize(
                            resume.fileSize
                          )}
                          {" • "}
                          {resume.pageCount} pages
                        </p>
                      </div>

                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          resumeId === resume.id
                            ? "border-primary-600 bg-primary-600"
                            : "border-slate-300"
                        }`}
                      />
                    </button>
                  )
                )}
              </div>
            )}

            {resumesQuery.data &&
              resumesQuery.data.pagination
                .totalPages > 1 &&
              !processing && (
                <div className="mt-5">
                  <ResumePagination
                    pagination={
                      resumesQuery.data.pagination
                    }
                    onPageChange={setPage}
                  />
                </div>
              )}
          </>
        )}
      </section>

      {/* Analysis workspace */}
      {resumeId && user ? (
        <>
          <p className="break-words text-sm text-slate-500">
            Selected resume:{" "}
            <strong>
              {selectedResume?.originalName ??
                "Previously selected document"}
            </strong>
          </p>

          <AnalysisWorkspace
            key={resumeId}
            resumeId={resumeId}
            userId={user.id}
            onProcessingChange={setProcessing}
          />
        </>
      ) : (
        <section className="rounded-xl border bg-white">

          <EmptyState
            icon={Sparkles}
            title="Ready when you are"
            description="Select a resume to generate or view AI-powered feedback."
          />
        </section>
      )}
    </div>
  );
};

export default AIAnalysisPage;