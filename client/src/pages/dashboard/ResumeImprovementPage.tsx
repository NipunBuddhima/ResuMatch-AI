import { useState } from "react";
import type { FormEvent } from "react";

import axios from "axios";
import { useMutation } from "@tanstack/react-query";

import {
  improveResume,
} from "../../services/resumeImprovement.service";

import type {
  ImprovementMode,
  ImprovementRequest,
} from "../../types/resumeImprovement.types";

import ImprovementResults from "../../components/resume-improvement/ImprovementResults";

const modes: {
  id: ImprovementMode;
  title: string;
  description: string;
  placeholder: string;
}[] = [
  {
    id: "summary",
    title: "Professional Summary",
    description: "Create a stronger career summary.",
    placeholder:
      "Enter your qualifications, technical skills, experience and career interests...",
  },

  {
    id: "bullet",
    title: "Experience Bullet",
    description: "Improve your work experience descriptions.",
    placeholder:
      "Enter your existing work experience bullet or responsibilities...",
  },

  {
    id: "project",
    title: "Project Description",
    description: "Highlight your technical project contributions.",
    placeholder:
      "Enter your project description, technologies and implemented features...",
  },

  {
    id: "keywords",
    title: "Job Keywords",
    description: "Identify relevant job description keywords.",
    placeholder:
      "Enter the skills or experience already mentioned in your resume...",
  },
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:bg-slate-100";

const getErrorMessage = (
  error: unknown
): string => {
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

const ResumeImprovementPage = () => {
  const [mode, setMode] =
    useState<ImprovementMode>("summary");

  const [text, setText] =
    useState("");

  const [targetRole, setTargetRole] =
    useState("");

  const [jobDescription, setJobDescription] =
    useState("");

  const [consent, setConsent] =
    useState(false);

  const [synthetic, setSynthetic] =
    useState(false);

  const mutation = useMutation({
    mutationFn: improveResume,
    retry: false,
    gcTime: 0,

    onSuccess: () => {
      setConsent(false);
    },
  });

  const selectedMode = modes.find(
    (item) => item.id === mode
  )!;

  const isKeywordMode = mode === "keywords";

  const canSubmit =
    text.trim().length >= 10 &&
    text.length <= 4000 &&
    consent &&
    !mutation.isPending &&
    (
      !isKeywordMode ||
      (
        jobDescription.trim().length >= 50 &&
        jobDescription.length <= 12000
      )
    );

  const resetConsentAndResult = () => {
    setConsent(false);
    setSynthetic(false);
    mutation.reset();
  };

  const handleModeChange = (
    newMode: ImprovementMode
  ) => {
    if (newMode === mode) {
      return;
    }

    setMode(newMode);

    resetConsentAndResult();
  };

  const handleClear = () => {
    setText("");
    setTargetRole("");
    setJobDescription("");

    resetConsentAndResult();
  };

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    let payload: ImprovementRequest;

    if (mode === "keywords") {
      payload = {
        mode,
        text: text.trim(),
        jobDescription: jobDescription.trim(),
        consent,
        synthetic,
      };

    } else {
      payload = {
        mode,
        text: text.trim(),
        targetRole: targetRole.trim(),
        consent,
        synthetic,
      };
    }

    mutation.mutate(payload);
  };

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Resume Improvement
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Improve your resume content and highlight
          relevant experience with AI assistance.
        </p>
      </div>

      {/* Improvement Mode Selection */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            disabled={mutation.isPending}
            onClick={() => handleModeChange(item.id)}
            className={`rounded-xl border p-4 text-left transition disabled:opacity-50 ${
              mode === item.id
                ? "border-primary-500 bg-primary-50 ring-1 ring-primary-500"
                : "border-slate-200 bg-white hover:border-primary-300"
            }`}
          >
            <h2 className={`text-sm font-semibold ${
              mode === item.id
                ? "text-primary-700"
                : "text-slate-900"
            }`}>
              {item.title}
            </h2>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              {item.description}
            </p>
          </button>
        ))}
      </div>

      {/* Main Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-900">
          {selectedMode.title}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5"
        >

          {/* Target Role */}
          {!isKeywordMode && (
            <div>
              <label
                htmlFor="targetRole"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Target Job Role (Optional)
              </label>

              <input
                id="targetRole"
                type="text"
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Associate Software Engineer"
                value={targetRole}
                disabled={mutation.isPending}
                onChange={(event) => {
                  setTargetRole(event.target.value);
                  resetConsentAndResult();
                }}
              />
            </div>
          )}

          {/* Original Resume Content */}
          <div>
            <label
              htmlFor="resumeContent"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Existing Resume Content
            </label>

            <textarea
              id="resumeContent"
              rows={7}
              minLength={10}
              maxLength={4000}
              required
              value={text}
              disabled={mutation.isPending}
              placeholder={selectedMode.placeholder}
              className={`${inputClass} resize-y`}
              onChange={(event) => {
                setText(event.target.value);
                resetConsentAndResult();
              }}
            />

            <div className="mt-1 text-right text-xs text-slate-500">
              {text.length}/4000 characters
            </div>
          </div>

          {/* Job Description for Keyword Suggestions */}
          {isKeywordMode && (
            <div>
              <label
                htmlFor="jobDescription"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Job Description
              </label>

              <textarea
                id="jobDescription"
                rows={8}
                minLength={50}
                maxLength={12000}
                required
                value={jobDescription}
                disabled={mutation.isPending}
                placeholder="Paste the job description..."
                className={`${inputClass} resize-y`}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  resetConsentAndResult();
                }}
              />

              <div className="mt-1 text-right text-xs text-slate-500">
                {jobDescription.length}/12000 characters
              </div>
            </div>
          )}

          {/* AI Processing Consent */}
          <div className="space-y-3 rounded-xl bg-slate-50 p-4">

            <p className="text-sm leading-6 text-slate-600">
              {isKeywordMode
                ? "Gemini processes your job description. Existing resume content is compared by the backend."
                : "Gemini processes the resume section and target role you provide. Remove unnecessary personal or confidential details."}
            </p>

            <p className="text-xs text-slate-500">
              Generated improvements are not automatically
              saved to your resume or database.
            </p>

            <label className="flex items-start gap-3 text-sm text-slate-700">

              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                disabled={mutation.isPending}
                className="mt-1"
                required
              />

              <span>
                I consent to processing the provided content
                as described above.
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-slate-700">

              <input
                type="checkbox"
                checked={synthetic}
                onChange={(event) => setSynthetic(event.target.checked)}
                disabled={mutation.isPending}
                className="mt-1"
              />

              <span>
                All provided content is fictional and contains
                no sensitive, personal or confidential information.
                Required for synthetic-mode testing.
              </span>
            </label>
          </div>

          {/* Error State */}
          {mutation.isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              {getErrorMessage(mutation.error)}
            </p>
          )}

          {/* Form Buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending
                ? "Generating..."
                : isKeywordMode
                  ? "Find Keywords"
                  : "Improve with AI"}
            </button>

            <button
              type="button"
              disabled={mutation.isPending}
              onClick={handleClear}
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Clear
            </button>

          </div>

          {mutation.isPending && (
            <p
              role="status"
              className="animate-pulse text-sm text-primary-600"
            >
              AI is processing your content.
              Please wait...
            </p>
          )}

        </form>
      </section>

      {/* Improvement Result */}
      {mutation.data && (
        <ImprovementResults
          result={mutation.data}
        />
      )}

    </div>
  );
};

export default ResumeImprovementPage;