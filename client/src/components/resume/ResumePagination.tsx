import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Button from "../ui/Button";

import type {
  ResumePaginationData,
} from "../../types/resume.types";

interface ResumePaginationProps {
  pagination: ResumePaginationData;

  onPageChange: (page: number) => void;
}

const ResumePagination = ({
  pagination,
  onPageChange,
}: ResumePaginationProps) => {
  const {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  const start =
    total === 0
      ? 0
      : (page - 1) * limit + 1;

  const end = Math.min(
    page * limit,
    total
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4">

      <p className="text-sm text-slate-500">
        Showing {start}–{end} of {total} resumes
      </p>

      <div className="flex items-center gap-3">

        <Button
          variant="outline"
          size="sm"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          Previous
        </Button>

        <span className="text-sm font-medium">
          {page} / {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
};

export default ResumePagination;