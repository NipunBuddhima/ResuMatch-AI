import { Loader2 } from "lucide-react";

interface UploadProgressProps {
  progress: number | null;
}

const UploadProgress = ({
  progress,
}: UploadProgressProps) => {
  const isProcessing = progress === 100;

  return (
    <div className="rounded-xl border border-primary-100 bg-primary-50 p-5">

      <div
        role="status"
        className="flex items-center gap-3"
      >
        <Loader2
          size={24}
          className="shrink-0 animate-spin text-primary-600"
        />

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">
            {isProcessing
              ? "Processing your resume..."
              : "Uploading your resume..."}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {isProcessing
              ? "Extracting text and saving your resume."
              : "Sending your file to the server."}
          </p>
        </div>

        {progress !== null && (
          <span className="text-sm font-semibold text-primary-600">
            {progress}%
          </span>
        )}
      </div>

      <div
        role="progressbar"
        aria-label="File transfer progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress ?? undefined}
        className="mt-4 h-2 overflow-hidden rounded-full bg-primary-100"
      >
        <div
          className={`h-full rounded-full bg-primary-600 transition-all ${
            progress === null
              ? "w-1/3 animate-pulse"
              : ""
          }`}

          style={
            progress !== null
              ? { width: `${progress}%` }
              : undefined
          }
        />
      </div>
    </div>
  );
};

export default UploadProgress;