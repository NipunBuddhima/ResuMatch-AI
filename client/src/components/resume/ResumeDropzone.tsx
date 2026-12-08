import {
  useRef,
  useState,
  type DragEvent,
} from "react";

import {
  UploadCloud,
} from "lucide-react";

import Button from "../ui/Button";

interface ResumeDropzoneProps {
  onFileSelect: (file: File) => void;

  onError: (message: string) => void;

  disabled?: boolean;
}

const ResumeDropzone = ({
  onFileSelect,
  onError,
  disabled = false,
}: ResumeDropzoneProps) => {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] =
    useState(false);

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();

    setIsDragging(false);

    if (disabled) return;

    const files = event.dataTransfer.files;

    if (files.length !== 1) {
      onError(
        "Please upload one PDF file at a time."
      );

      return;
    }

    const file = files[0];

    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();

        if (!disabled) {
          setIsDragging(true);
        }
      }}

      onDragLeave={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null
          )
        ) {
          setIsDragging(false);
        }
      }}

      onDrop={handleDrop}

      className={`rounded-xl border-2 border-dashed px-5 py-12 text-center transition-colors ${
        isDragging
          ? "border-primary-600 bg-primary-50"
          : "border-slate-300 bg-slate-50 hover:border-primary-500"
      } ${disabled ? "opacity-60" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        disabled={disabled}
        className="hidden"

        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            onFileSelect(file);
          }

          event.target.value = "";
        }}
      />

      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-primary-600">
        <UploadCloud size={36} />
      </div>

      <h2 className="text-xl font-semibold">
        {isDragging
          ? "Drop your resume here"
          : "Drag and drop your resume here"}
      </h2>

      <p className="mt-3 text-sm text-slate-500">
        or browse files from your device
      </p>

      <Button
        className="mt-5"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        Browse Files
      </Button>

      <p className="mt-5 text-xs text-slate-400">
        PDF only • Maximum 5 MB • Up to 10 pages
      </p>
    </div>
  );
};

export default ResumeDropzone;