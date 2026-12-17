import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useQueryClient,
} from "@tanstack/react-query";

import {
  Upload,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import resumeService from "../../services/resume.service";

import ResumeDropzone from "../../components/resume/ResumeDropzone";
import SelectedFileCard from "../../components/resume/SelectedFileCard";
import UploadProgress from "../../components/resume/UploadProgress";

import Button from "../../components/ui/Button";

import {
  validateResume,
} from "../../utils/validateResume";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

const UploadResumePage = () => {
  const { user } = useAuth();

  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const [file, setFile] =
    useState<File | null>(null);

  const [error, setError] =
    useState("");

  const [isUploading, setIsUploading] =
    useState(false);

  const [progress, setProgress] =
    useState<number | null>(0);

  const handleFileSelect = (
    selectedFile: File
  ) => {
    if (isUploading) return;

    setError("");

    const validationError =
      validateResume(selectedFile);

    if (validationError) {
      setFile(null);
      setError(validationError);

      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file || isUploading) return;

    setError("");
    setProgress(0);
    setIsUploading(true);

    try {
      const resume =
        await resumeService.uploadResume(
          file,
          setProgress
        );

      void queryClient.invalidateQueries({
        queryKey: ["dashboard", user?.id],
      });

      void queryClient.invalidateQueries({
          queryKey: ["resumes", user?.id],
        });

      navigate(
        `/dashboard/resumes/${resume.id}`,
        {
          replace: true,
          state: {
            uploaded: true,
          },
        }
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">

          <Link
            to="/dashboard/resumes"
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600"
          >
            <ArrowLeft size={17} />
            Back to My Resumes
          </Link>

      <div>
        <h1 className="text-3xl font-bold">
          Upload Your Resume
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Upload a PDF resume to prepare it for
          AI-powered analysis.
        </p>
      </div>

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {!file ? (
          <ResumeDropzone
            onFileSelect={handleFileSelect}
            onError={setError}
            disabled={isUploading}
          />
        ) : (
          <SelectedFileCard
            file={file}
            disabled={isUploading}
            onRemove={() => {
              setFile(null);
              setError("");
              setProgress(0);
            }}
          />
        )}

        {isUploading && (
          <UploadProgress
            progress={progress}
          />
        )}

        <Button
          className="w-full"
          size="lg"
          disabled={!file || isUploading}
          onClick={handleUpload}
        >
          <Upload size={20} />

          {isUploading
            ? "Please wait..."
            : "Upload & Process Resume"}
        </Button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <h2 className="text-lg font-semibold">
          Resume Guidelines
        </h2>

        <div className="mt-4 space-y-3">

          {[
            "Upload a text-based PDF document.",
            "Maximum file size is 5 MB.",
            "Your resume must contain 1 to 10 pages.",
            "Password-protected PDFs are not supported.",
            "Scanned image-only PDFs are not supported.",
          ].map((guideline) => (
            <div
              key={guideline}
              className="flex items-start gap-3 text-sm text-slate-600"
            >
              <CheckCircle2
                size={17}
                className="shrink-0 text-green-600"
              />

              {guideline}
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50 p-5">

        <ShieldCheck
          size={24}
          className="shrink-0 text-primary-600"
        />

        <div>
          <h3 className="font-semibold text-primary-700">
            Private Resume Storage
          </h3>

          <p className="mt-1 text-sm text-slate-600">
            Your resume is stored in your account.
            It is not publicly accessible and is not
            sent to an AI provider during this step.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadResumePage;