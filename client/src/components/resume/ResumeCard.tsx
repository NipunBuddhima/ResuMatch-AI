import { Link } from "react-router-dom";

import {
  FileText,
  Download,
  Pencil,
  Trash2,
  Eye,
  Loader2,
} from "lucide-react";

import Button from "../ui/Button";

import type {
  ResumeSummary,
} from "../../types/resume.types";

import {
  formatDate,
  formatFileSize,
} from "../../utils/format";

interface ResumeCardProps {
  resume: ResumeSummary;
  view: "grid" | "list";

  downloading: boolean;

  onDownload: () => void;
  onRename: () => void;
  onDelete: () => void;
}

const ResumeCard = ({
  resume,
  view,
  downloading,
  onDownload,
  onRename,
  onDelete,
}: ResumeCardProps) => {
  return (
    <article
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${
        view === "list"
          ? "flex flex-wrap items-center gap-5"
          : "space-y-5"
      }`}
    >
      <div className="min-w-0 flex-1 space-y-4">

        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-red-50 p-3 text-red-600">
            <FileText size={28} />
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            Parsed
          </span>
        </div>

        <div>
          <h3
            title={resume.originalName}
            className="break-all font-semibold"
          >
            {resume.originalName}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            {formatFileSize(resume.fileSize)}
            {" • "}
            {resume.pageCount} pages
            {" • "}
            {resume.wordCount} words
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Uploaded {formatDate(resume.createdAt)}
          </p>
        </div>
      </div>

      <div
        className={
          view === "grid"
            ? "space-y-3 border-t pt-4"
            : "w-full space-y-3 md:w-auto"
        }
      >
        <Link
          to={`/dashboard/resumes/${resume.id}`}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-100"
        >
          <Eye size={17} />
          View Resume
        </Link>

        <div className="flex flex-wrap justify-between gap-1">

          <Button
            size="sm"
            variant="ghost"
            disabled={downloading}
            onClick={onDownload}
          >
            {downloading ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Download size={16} />
            )}

            Download
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={downloading}
            onClick={onRename}
          >
            <Pencil size={16} />
            Rename
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="text-red-600 hover:bg-red-50"
            disabled={downloading}
            onClick={onDelete}
          >
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
};

export default ResumeCard;