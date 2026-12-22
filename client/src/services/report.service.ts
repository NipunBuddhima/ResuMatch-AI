import axios from "axios";
import api from "../api/axios";

export type ReportType =
  | "analysis"
  | "job-match";

const getReportEndpoint = (
  type: ReportType,
  id: string
): string => {

  return type === "analysis"
    ? `/reports/${id}/pdf`
    : `/reports/job-matches/${id}/pdf`;
};

export const getPdfFilename = (
  type: ReportType,
  id: string
): string => {

  return `resumatch-${type}-${id}.pdf`;
};

const getBlobErrorMessage = async (
  error: unknown
): Promise<string> => {

  if (axios.isAxiosError(error)) {

    const data =
      error.response?.data;

    if (data instanceof Blob) {

      try {

        const text =
          await data.text();

        const parsed = JSON.parse(
          text
        ) as {
          message?: unknown;
        };

        if (
          typeof parsed.message === "string"
        ) {
          return parsed.message;
        }

      } catch {
        // Fall back to a generic message
      }
    }

    if (
      typeof data?.message === "string"
    ) {
      return data.message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Unable to generate PDF report";
};

export const getReportPdf = async (
  type: ReportType,
  id: string
): Promise<Blob> => {

  try {

    const response =
      await api.get<Blob>(
        getReportEndpoint(type, id),

        {
          responseType: "blob",
          timeout: 30000,
        }
      );

    if (
      !response.data.type.includes(
        "application/pdf"
      )
    ) {
      throw new Error(
        "The server did not return a PDF document"
      );
    }

    return response.data;

  } catch (error) {
  throw new Error(
    await getBlobErrorMessage(error),
    { cause: error }
  );
}
};

export const downloadPdfBlob = (
  blob: Blob,
  filename: string
): void => {

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;
  link.download = filename;

  try {

    document.body.appendChild(link);

    link.click();

  } finally {

    link.remove();

    window.setTimeout(
      () => {
        URL.revokeObjectURL(url);
      },
      1000
    );
  }
};