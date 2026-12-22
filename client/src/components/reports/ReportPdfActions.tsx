import { useState } from "react";

import {
  Download,
  Printer,
  Loader2,
} from "lucide-react";

import {
  getReportPdf,
  getPdfFilename,
  downloadPdfBlob,
} from "../../services/report.service";

import type {
  ReportType,
} from "../../services/report.service";

interface Props {
  type: ReportType;
  reportId: string;
}

type Action =
  | "download"
  | "preview";

const ReportPdfActions = ({
  type,
  reportId,
}: Props) => {

  const [pending, setPending] =
    useState<Action | null>(null);

  const [error, setError] =
    useState("");

  const handleDownload = async () => {

    setPending("download");
    setError("");

    try {

      const blob =
        await getReportPdf(
          type,
          reportId
        );

      downloadPdfBlob(
        blob,
        getPdfFilename(
          type,
          reportId
        )
      );

    } catch (error: unknown) {

      setError(
        error instanceof Error
          ? error.message
          : "Unable to download PDF"
      );

    } finally {

      setPending(null);
    }
  };

  const handlePreview = async () => {

    setError("");

    // Open immediately from the click event
    // to reduce browser pop-up blocking
    const preview =
      window.open(
        "about:blank",
        "_blank"
      );

    if (!preview) {
      setError(
        "Allow pop-ups or use Download PDF to view and print your report."
      );

      return;
    }

    setPending("preview");

    try {

      preview.opener = null;

      preview.document.title =
        "Preparing PDF Report";

      preview.document.body.textContent =
        "Preparing your PDF report...";

      const blob =
        await getReportPdf(
          type,
          reportId
        );

      if (preview.closed) {
        return;
      }

      const url =
        URL.createObjectURL(blob);

      try {

        preview.location.replace(url);

      } catch (error) {

        URL.revokeObjectURL(url);

        throw error;
      }

      // Release the object URL when the preview closes
      const timer = window.setInterval(
        () => {

          if (preview.closed) {

            window.clearInterval(timer);

            URL.revokeObjectURL(url);
          }
        },
        1000
      );

    } catch (error: unknown) {

      if (!preview.closed) {
        preview.close();
      }

      setError(
        error instanceof Error
          ? error.message
          : "Unable to preview PDF"
      );

    } finally {

      setPending(null);
    }
  };

  return (
    <div className="space-y-3">

      <div className="flex flex-wrap gap-3">

        {/* Download Button */}
        <button
          type="button"
          onClick={handleDownload}
          disabled={pending !== null}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {pending === "download" ? (
            <Loader2
              size={17}
              className="animate-spin"
            />
          ) : (
            <Download size={17} />
          )}

          {pending === "download"
            ? "Generating PDF..."
            : "Download PDF"}

        </button>

        {/* Preview / Print Button */}
        <button
          type="button"
          onClick={handlePreview}
          disabled={pending !== null}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {pending === "preview" ? (
            <Loader2
              size={17}
              className="animate-spin"
            />
          ) : (
            <Printer size={17} />
          )}

          {pending === "preview"
            ? "Preparing..."
            : "Preview / Print"}

        </button>

      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

    </div>
  );
};

export default ReportPdfActions;