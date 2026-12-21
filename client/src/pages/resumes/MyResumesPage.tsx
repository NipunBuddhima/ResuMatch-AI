import {
  useState,
  type FormEvent,
} from "react";

import { Link } from "react-router-dom";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Plus,
  Files,
  Search,
  SearchX,
  LayoutGrid,
  List,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import resumeService from "../../services/resume.service";

import ResumeCard from "../../components/resume/ResumeCard";

import ResumeActionDialog from "../../components/resume/ResumeActionDialog";

import ResumePagination from "../../components/resume/ResumePagination";

import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";

import {
  getErrorMessage,
} from "../../utils/getErrorMessage";

import type {
  ResumeSummary,
  ResumeSort,
  ResumePageFilter,
  ResumeQueryParams,
} from "../../types/resume.types";

type ResumeAction = {
  resume: ResumeSummary;
  mode: "rename" | "delete";
};

const MyResumesPage = () => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] =
    useState("");

  const [search, setSearch] = useState("");

  const [sort, setSort] =
    useState<ResumeSort>("newest");

  const [pages, setPages] =
    useState<ResumePageFilter>("all");

  const [view, setView] =
    useState<"grid" | "list">("grid");

  const [action, setAction] =
    useState<ResumeAction | null>(null);

  const [downloadingIds, setDownloadingIds] =
    useState<string[]>([]);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const params: ResumeQueryParams = {
    page,
    limit: 6,
    search,
    sort,
    pages,
  };

  const resumesQuery = useQuery({
    queryKey: [
      "resumes",
      user?.id,
      params,
    ],

    queryFn: () =>
      resumeService.getAllResumes(params),

    enabled: Boolean(user?.id),
  });

  const refreshResumeData = () => {
    void queryClient.invalidateQueries({
      queryKey: ["resumes", user?.id],
    });

    void queryClient.invalidateQueries({
      queryKey: ["dashboard", user?.id],
    });
  };

  const handleSearch = (
    event: FormEvent
  ) => {
    event.preventDefault();

    setSearch(searchInput.trim());
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setSort("newest");
    setPages("all");
    setPage(1);
  };

  const handleDownload = async (
    resume: ResumeSummary
  ) => {
    if (downloadingIds.includes(resume.id)) {
      return;
    }

    setError("");
    setMessage("");

    setDownloadingIds((previous) => [
      ...previous,
      resume.id,
    ]);

    try {
      await resumeService.downloadResume(
        resume.id,
        resume.originalName
      );

      setMessage("PDF download started.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDownloadingIds((previous) =>
        previous.filter(
          (id) => id !== resume.id
        )
      );
    }
  };

  const handleAction = async (
    name: string
  ) => {
    if (!action) return;

    setMessage("");
    setError("");

    const resumeId = action.resume.id;

    if (action.mode === "rename") {
      await resumeService.renameResume(
        resumeId,
        name
      );

      setMessage(
        "Resume renamed successfully."
      );
    } else {
              await resumeService.deleteResume(
                resumeId
              );

              queryClient.removeQueries({
                queryKey: [
                  "analysis",
                  user?.id,
                  resumeId,
                ],
              });

              void queryClient.invalidateQueries({
                  queryKey: ["job-matches", user?.id],
                });

                void queryClient.invalidateQueries({
                  queryKey: ["analysis-history", user?.id],
                });

              setMessage(
                "Resume and associated analysis deleted successfully."
              );
            }

    void queryClient.invalidateQueries({
      queryKey: [
        "resume",
        user?.id,
        resumeId,
      ],
    });

    refreshResumeData();

    setAction(null);
  };

  const data = resumesQuery.data;

  const hasFilters =
    search !== "" ||
    pages !== "all";

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold">
            My Resumes
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and organize your uploaded
            resume documents.
          </p>
        </div>

        <Link
          to="/dashboard/resumes/upload"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={20} />
          Upload Resume
        </Link>
      </div>

      {/* Feedback messages */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={20} />
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">

        {[
          {
            label: "Total Resumes",
            value: data?.totalResumes ?? "—",
          },
          {
            label: "Matching Results",
            value: data?.pagination.total ?? "—",
          },
          {
            label: "Current Page",
            value: data
              ? `${data.pagination.page} / ${data.pagination.totalPages}`
              : "—",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border bg-white p-5"
          >
            <p className="text-sm text-slate-500">
              {stat.label}
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <section className="space-y-4 rounded-xl border bg-white p-4">

        <div className="flex flex-wrap items-center gap-3">

          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 basis-64 items-center gap-2"
          >
            <div className="relative min-w-0 flex-1">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                aria-label="Search resumes"
                placeholder="Search resumes..."
                maxLength={100}
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <Button type="submit">
              Search
            </Button>
          </form>

          <select
            aria-label="Filter by page count"
            value={pages}
            onChange={(event) => {
              setPages(
                event.target.value as ResumePageFilter
              );

              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
          >
            <option value="all">
              All page counts
            </option>

            <option value="single">
              Single page
            </option>

            <option value="multiple">
              Multiple pages
            </option>
          </select>

          <select
            aria-label="Sort resumes"
            value={sort}
            onChange={(event) => {
              setSort(
                event.target.value as ResumeSort
              );

              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm"
          >
            <option value="newest">
              Newest first
            </option>

            <option value="oldest">
              Oldest first
            </option>

            <option value="name_asc">
              Name A–Z
            </option>

            <option value="name_desc">
              Name Z–A
            </option>

            <option value="size_desc">
              Largest first
            </option>
          </select>

          <div className="flex gap-1 rounded-lg border p-1">

            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`rounded-md p-2 ${
                view === "grid"
                  ? "bg-primary-600 text-white"
                  : "text-slate-500"
              }`}
            >
              <LayoutGrid size={19} />
            </button>

            <button
              type="button"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`rounded-md p-2 ${
                view === "list"
                  ? "bg-primary-600 text-white"
                  : "text-slate-500"
              }`}
            >
              <List size={19} />
            </button>
          </div>
        </div>

        {(hasFilters || sort !== "newest") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
          >
            Reset Filters
          </Button>
        )}
      </section>

      {/* Loading state */}
      {resumesQuery.isPending ? (
        <div
          role="status"
          aria-label="Loading resumes"
          className={`grid gap-4 ${
            view === "grid"
              ? "sm:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1"
          }`}
        >
          {Array.from(
            { length: 6 },
            (_, index) => (
              <div
                key={index}
                className="animate-pulse space-y-4 rounded-xl border bg-white p-5"
              >
                <div className="h-12 w-12 rounded-lg bg-slate-200" />
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
                <div className="h-10 rounded bg-slate-100" />
              </div>
            )
          )}
        </div>
      ) : resumesQuery.isError ? (
        <div className="rounded-xl border bg-white p-10 text-center">

          <AlertCircle
            size={36}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-semibold">
            Unable to load resumes
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {getErrorMessage(resumesQuery.error)}
          </p>

          <Button
            className="mt-5"
            onClick={() => {
              void resumesQuery.refetch();
            }}
          >
            Try Again
          </Button>
        </div>
      ) : data?.resumes.length === 0 ? (
        <div className="rounded-xl border bg-white pb-8">

          <EmptyState
            icon={hasFilters ? SearchX : Files}
            title={
              hasFilters
                ? "No matching resumes"
                : "No resumes uploaded yet"
            }
            description={
              hasFilters
                ? "Try a different search or reset your filters."
                : "Upload your first resume to get started."
            }
          />

          <div className="flex justify-center">

            {hasFilters ? (
              <Button onClick={resetFilters}>
                Clear Filters
              </Button>
            ) : (
              <Link
                to="/dashboard/resumes/upload"
                className="rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Upload First Resume
              </Link>
            )}
          </div>
        </div>
      ) : data ? (
        <>
          {/* Resume listing */}
          <div
            className={`grid gap-4 ${
              view === "grid"
                ? "sm:grid-cols-2 xl:grid-cols-3"
                : "grid-cols-1"
            }`}
          >
            {data.resumes.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                view={view}
                downloading={
                  downloadingIds.includes(
                    resume.id
                  )
                }
                onDownload={() => {
                  void handleDownload(resume);
                }}
                onRename={() =>
                  setAction({
                    resume,
                    mode: "rename",
                  })
                }
                onDelete={() =>
                  setAction({
                    resume,
                    mode: "delete",
                  })
                }
              />
            ))}
          </div>

          {/* Pagination */}
          <ResumePagination
            pagination={data.pagination}
            onPageChange={setPage}
          />
        </>
      ) : null}

      {/* Rename / Delete dialog */}
      {action && (
        <ResumeActionDialog
          key={`${action.resume.id}-${action.mode}`}
          resume={action.resume}
          mode={action.mode}
          onClose={() => setAction(null)}
          onConfirm={handleAction}
        />
      )}
    </div>
  );
};

export default MyResumesPage;