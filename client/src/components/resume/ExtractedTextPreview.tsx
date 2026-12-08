import {
  useState,
} from "react";

import {
  Copy,
  Check,
  FileText,
} from "lucide-react";

import Button from "../ui/Button";

interface ExtractedTextPreviewProps {
  text: string;
}

const ExtractedTextPreview = ({
  text,
}: ExtractedTextPreviewProps) => {
  const [copied, setCopied] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleCopy = async () => {
    setError("");

    try {
      await navigator.clipboard.writeText(text);

      setCopied(true);
    } catch {
      setError(
        "Unable to copy text. Please select and copy it manually."
      );
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary-50 p-3 text-primary-600">
            <FileText size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Extracted Text
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Text extracted from your PDF document.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
        >
          {copied ? (
            <Check size={16} />
          ) : (
            <Copy size={16} />
          )}

          {copied ? "Copied!" : "Copy Text"}
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <div className="mt-5 max-h-[500px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-5">

        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-700">
          {text}
        </pre>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {text.length.toLocaleString()} characters
        extracted
      </p>
    </section>
  );
};

export default ExtractedTextPreview;