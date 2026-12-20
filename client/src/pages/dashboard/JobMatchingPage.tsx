import { useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useSearchParams } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import resumeService from "../../services/resume.service";

import {
  createJobMatch,
  getJobMatches,
  getJobMatchById,
  deleteJobMatch,
} from "../../services/jobMatch.service";

import JobMatchResults from "../../components/job-matching/JobMatchResults";

import type { ResumeSummary } from "../../types/resume.types";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:bg-slate-100";

const primaryButtonClass =
  "rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-40";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
};

const JobMatchingPage = () => {
  const { user } = useAuth();
  const userId = user?.id;

  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();

  const resumeId = searchParams.get("resumeId") ?? "";
  const matchId = searchParams.get("matchId") ?? "";

  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [consent, setConsent] = useState(false);
  const [synthetic, setSynthetic] = useState(false);

  const [resumePage, setResumePage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);

 const resumeParams = {
  page: resumePage,
  limit: 10,
  search: "",
  sort: "newest" as const,
  pages: "all" as const,
};

  const resumesQuery = useQuery({
    queryKey: ["resumes", userId, resumeParams],

    queryFn: () => resumeService.getAllResumes(resumeParams),

    enabled: Boolean(userId),
  });

  const historyQuery = useQuery({
    queryKey: ["job-matches", userId, "history", historyPage],

    queryFn: () => getJobMatches(historyPage, 10),

    enabled: Boolean(userId),
  });

  const reportQuery = useQuery({
    queryKey: ["job-matches", userId, "detail", matchId],

    queryFn: () => getJobMatchById(matchId),

    enabled: Boolean(userId && matchId),
  });

  const selectReport = (id: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (id) {
        next.set("matchId", id);
      } else {
        next.delete("matchId");
      }

      return next;
    });
  };

  const invalidateReports = () => {
    void queryClient.invalidateQueries({
      queryKey: ["job-matches", userId],
    });

    void queryClient.invalidateQueries({
      queryKey: ["dashboard", userId],
    });
  };

  const createMutation = useMutation({
    mutationFn: createJobMatch,

    retry: false,

    onSuccess: invalidateReports,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteJobMatch,

    onSuccess: invalidateReports,
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !resumeId ||
      jobTitle.trim().length < 2 ||
      jobDescription.trim().length < 50 ||
      !consent ||
      createMutation.isPending
    ) {
      return;
    }

    createMutation.mutate(
      {
        resumeId,
        jobTitle: jobTitle.trim(),
        jobDescription: jobDescription.trim(),
        consent,
        synthetic,
      },
      {
        onSuccess: (match) => {
          selectReport(match._id);

          setHistoryPage(1);
          setConsent(false);
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Delete this job match report? This cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(id, {
      onSuccess: () => {
        if (matchId === id) {
          selectReport("");
        }

        queryClient.removeQueries({
          queryKey: [
            "job-matches",
            userId,
            "detail",
            id,
          ],
          exact: true,
        });
      },
    });
  };

  const resumes: ResumeSummary[] =
  resumesQuery.data?.resumes ?? [];

  const selectedResumeOnPage = resumes.some(
    (resume) => resume.id === resumeId
  );

  const canSubmit =
    Boolean(resumeId) &&
    jobTitle.trim().length >= 2 &&
    jobTitle.trim().length <= 100 &&
    jobDescription.trim().length >= 50 &&
    jobDescription.length <= 12000 &&
    consent &&
    !createMutation.isPending;

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Job Matching
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Compare your resume with a job description
          and discover missing skills.
        </p>
      </div>

      {/* Matching Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="mb-6 text-lg font-semibold text-slate-900">
          Create New Job Match
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Resume Selection */}
          <div>
            <label
              htmlFor="resume"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Select Resume
            </label>

            <select
              id="resume"
              value={resumeId}
              className={inputClass}
              disabled={
                resumesQuery.isPending ||
                createMutation.isPending
              }
              onChange={(event) => {
                const value = event.target.value;

                setSearchParams((previous) => {
                  const next = new URLSearchParams(previous);

                  if (value) {
                    next.set("resumeId", value);
                  } else {
                    next.delete("resumeId");
                  }

                  return next;
                });
              }}
              required
            >
              <option value="">
                {resumesQuery.isPending
                  ? "Loading resumes..."
                  : "Choose your resume"}
              </option>

              {resumeId && !selectedResumeOnPage && (
                <option value={resumeId}>
                  Selected resume ({resumeId.slice(-6)})
                </option>
              )}

              {resumes.map((resume) => (
                <option
                  key={resume.id}
                  value={resume.id}
                >
                  {resume.originalName}
                </option>
              ))}
            </select>

            {resumesQuery.isError && (
              <p className="mt-2 text-sm text-red-600">
                {getErrorMessage(resumesQuery.error)}
              </p>
            )}

            {resumesQuery.isSuccess &&
              resumes.length === 0 &&
              resumePage === 1 && (
                <p className="mt-2 text-sm text-amber-600">
                  Upload a resume before creating a job match.
                </p>
              )}

            {(resumesQuery.data?.pagination.totalPages ?? 0) > 1 && (
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  className={secondaryButtonClass}
                  disabled={
                    resumePage === 1 ||
                    createMutation.isPending
                  }
                  onClick={() => setResumePage((page) => page - 1)}
                >
                  Previous
                </button>

                <span className="text-xs text-slate-500">
                  Page {resumePage}
                </span>

                <button
                  type="button"
                  className={secondaryButtonClass}
                  disabled={
                    !resumesQuery.data?.pagination.hasNextPage ||
                    createMutation.isPending
                  }
                  onClick={() => setResumePage((page) => page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Job Title */}
          <div>
            <label
              htmlFor="jobTitle"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Job Title
            </label>

            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              placeholder="e.g. Junior Software Engineer"
              minLength={2}
              maxLength={100}
              className={inputClass}
              disabled={createMutation.isPending}
              required
            />
          </div>

          {/* Job Description */}
          <div>
            <label
              htmlFor="jobDescription"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Job Description
            </label>

            <textarea
              id="jobDescription"
              rows={10}
              value={jobDescription}
              onChange={(event) => {
                setJobDescription(event.target.value);
                setConsent(false);
                setSynthetic(false);
              }}
              placeholder="Paste the complete job description here..."
              minLength={50}
              maxLength={12000}
              className={`${inputClass} resize-y`}
              disabled={createMutation.isPending}
              required
            />

            <div className="mt-1 text-right text-xs text-slate-500">
              {jobDescription.length}/12000 characters
            </div>
          </div>

          {/* AI Data Consent */}
          <div className="space-y-3 rounded-xl bg-slate-50 p-4">

            <p className="text-sm text-slate-600">
              Gemini processes your job description to
              identify relevant skills. Resume text is
              processed by our backend. Your job description
              and resulting report will be saved to your account.
            </p>

            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                disabled={createMutation.isPending}
                className="mt-1"
                required
              />

              <span>
                I consent to AI processing of this job description.
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={synthetic}
                onChange={(event) => setSynthetic(event.target.checked)}
                disabled={createMutation.isPending}
                className="mt-1"
              />

              <span>
                This is a fictional job description containing
                no personal or confidential information.
                Required when testing in synthetic mode.
              </span>
            </label>
          </div>

          {createMutation.isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {getErrorMessage(createMutation.error)}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            {createMutation.isPending
              ? "Analyzing job requirements..."
              : "Analyze Job Match"}
          </button>

          {createMutation.isPending && (
            <p
              role="status"
              className="animate-pulse text-sm text-primary-600"
            >
              Extracting job skills and comparing your resume...
            </p>
          )}
        </form>
      </section>

      {/* Selected Report */}
      {matchId && (
        <section>
          {reportQuery.isPending && (
            <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
              Loading job match report...
            </p>
          )}

          {reportQuery.isError && (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {getErrorMessage(reportQuery.error)}
            </p>
          )}

          {reportQuery.data && (
            <JobMatchResults match={reportQuery.data} />
          )}
        </section>
      )}

      {/* Job Matching History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h2 className="text-lg font-semibold text-slate-900">
          Job Matching History
        </h2>

        {historyQuery.isPending && (
          <p className="mt-4 text-sm text-slate-500">
            Loading history...
          </p>
        )}

        {historyQuery.isError && (
          <p className="mt-4 text-sm text-red-600">
            {getErrorMessage(historyQuery.error)}
          </p>
        )}

        {deleteMutation.isError && (
          <p className="mt-4 text-sm text-red-600">
            {getErrorMessage(deleteMutation.error)}
          </p>
        )}

        {historyQuery.isSuccess &&
          historyQuery.data.matches.length === 0 && (
            <div className="mt-4 rounded-xl bg-slate-50 p-8 text-center">
              <p className="font-medium text-slate-700">
                No job match reports found.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Generate a report to start building your history.
              </p>
            </div>
          )}

        <div className="mt-4 divide-y divide-slate-100">

          {historyQuery.data?.matches.map((match) => (
            <div
              key={match._id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >

              <div>
                <h3 className="font-medium text-slate-900">
                  {match.jobTitle}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {new Date(match.createdAt).toLocaleString()}
                </p>

                <p className="mt-1 text-sm font-semibold text-primary-600">
                  {match.matchScore}% Match
                </p>
              </div>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  className={secondaryButtonClass}
                  onClick={() => selectReport(match._id)}
                >
                  View Report
                </button>

                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  onClick={() => handleDelete(match._id)}
                >
                  Delete
                </button>

              </div>
            </div>
          ))}

        </div>

        {historyQuery.data &&
          (historyQuery.data.pagination.totalPages > 1 ||
            historyPage > 1) && (
              <div className="mt-4 flex items-center justify-between">

                <button
                  className={secondaryButtonClass}
                  disabled={historyPage === 1}
                  onClick={() => setHistoryPage((page) => page - 1)}
                >
                  Previous
                </button>

                <span className="text-sm text-slate-500">
                  Page {historyPage}
                </span>

                <button
                  className={secondaryButtonClass}
                  disabled={!historyQuery.data.pagination.hasNextPage}
                  onClick={() => setHistoryPage((page) => page + 1)}
                >
                  Next
                </button>

              </div>
            )}

      </section>

    </div>
  );
};

export default JobMatchingPage;