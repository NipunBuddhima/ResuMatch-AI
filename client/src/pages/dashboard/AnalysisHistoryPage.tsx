import { useState } from "react";
import type { FormEvent } from "react";

import axios from "axios";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "../../hooks/useAuth";

import {
  getAnalysisHistory,
  getAnalysisReport,
  deleteAnalysisReport,
} from "../../services/analysisHistory.service";

import type {
  HistoryQueryParams,
} from "../../types/analysisHistory.types";

import AnalysisReportDetail from
  "../../components/analysis-history/AnalysisReportDetail";

import ReportComparison from
  "../../components/analysis-history/ReportComparison";

type FilterState = Omit<
  HistoryQueryParams,
  "page" | "limit"
>;

const defaultFilters: FilterState = {
  search: "",
  sort: "newest",
  dateFrom: "",
  dateTo: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100";

const buttonClass =
  "rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong";
};

const AnalysisHistoryPage = () => {

  const { user } = useAuth();

  const userId = user?.id;

  const queryClient =
    useQueryClient();

  const [draft, setDraft] =
    useState<FilterState>({
      ...defaultFilters,
    });

  const [params, setParams] =
    useState<HistoryQueryParams>({
      ...defaultFilters,
      page: 1,
      limit: 10,
    });

  const [filterError, setFilterError] =
    useState("");

  const [viewId, setViewId] =
    useState("");

  const [compareIds, setCompareIds] =
    useState<string[]>([]);

  // Fetch history
  const historyQuery = useQuery({
    queryKey: [
      "analysis-history",
      userId,
      "list",
      params,
    ],

    queryFn: () =>
      getAnalysisHistory(params),

    enabled: Boolean(userId),
  });

  // Fetch a single report
  const reportQuery = useQuery({
    queryKey: [
      "analysis-history",
      userId,
      "detail",
      viewId,
    ],

    queryFn: () =>
      getAnalysisReport(viewId),

    enabled: Boolean(userId && viewId),
  });

  // Fetch selected reports for comparison
  const comparisonQuery = useQuery({
    queryKey: [
      "analysis-history",
      userId,
      "comparison",
      compareIds,
    ],

    queryFn: async () => {
      const firstId = compareIds[0];

      const secondId = compareIds[1];

      if (!firstId || !secondId) {
        throw new Error(
          "Select two analysis reports"
        );
      }

      const [first, second] =
        await Promise.all([
          getAnalysisReport(firstId),
          getAnalysisReport(secondId),
        ]);

      return {
        first,
        second,
      };
    },

    enabled: Boolean(
      userId && compareIds.length === 2
    ),
  });

  // Delete analysis report
  const deleteMutation = useMutation({
    mutationFn: deleteAnalysisReport,

    onSuccess: (_, id) => {
      setViewId((current) =>
        current === id ? "" : current
      );

      setCompareIds((current) =>
        current.filter(
          (item) => item !== id
        )
      );

      queryClient.removeQueries({
        queryKey: [
          "analysis-history",
          userId,
          "detail",
          id,
        ],
        exact: true,
      });

      void queryClient.invalidateQueries({
        queryKey: [
          "analysis-history",
          userId,
        ],
      });

      void queryClient.invalidateQueries({
        queryKey: ["analysis", userId],
      });

      void queryClient.invalidateQueries({
        queryKey: ["dashboard", userId],
      });
    },
  });

  const handleApplyFilters = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      draft.dateFrom &&
      draft.dateTo &&
      draft.dateFrom > draft.dateTo
    ) {
      setFilterError(
        "Start date must be before or equal to end date."
      );

      return;
    }

    setFilterError("");

    setParams({
      ...draft,
      search: draft.search.trim(),
      page: 1,
      limit: 10,
    });
  };

  const handleClearFilters = () => {
    setDraft({
      ...defaultFilters,
    });

    setParams({
      ...defaultFilters,
      page: 1,
      limit: 10,
    });

    setFilterError("");
  };

  const toggleComparison = (
    id: string
  ) => {
    setCompareIds((current) => {

      if (current.includes(id)) {
        return current.filter(
          (item) => item !== id
        );
      }

      if (current.length >= 2) {
        return current;
      }

      return [...current, id];
    });
  };

  const handleDelete = (
    id: string
  ) => {
    const confirmed = window.confirm(
      "Delete this analysis report? " +
      "Your original resume will not be deleted. " +
      "This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    deleteMutation.mutate(id);
  };

  const reports =
    historyQuery.data?.reports ?? [];

  const pagination =
    historyQuery.data?.pagination;

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Analysis History
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View, compare and manage your previous resume analyses.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <form
          onSubmit={handleApplyFilters}
          className="space-y-4"
        >

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div>
              <label
                htmlFor="historySearch"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Search
              </label>

              <input
                id="historySearch"
                type="search"
                maxLength={100}
                value={draft.search}
                placeholder="Resume filename..."
                className={inputClass}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    search: event.target.value,
                  }))
                }
              />
            </div>

            <div>
              <label
                htmlFor="historyDateFrom"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                From Date (UTC)
              </label>

              <input
                id="historyDateFrom"
                type="date"
                value={draft.dateFrom}
                className={inputClass}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    dateFrom: event.target.value,
                  }))
                }
              />
            </div>

            <div>
              <label
                htmlFor="historyDateTo"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                To Date (UTC)
              </label>

              <input
                id="historyDateTo"
                type="date"
                value={draft.dateTo}
                className={inputClass}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    dateTo: event.target.value,
                  }))
                }
              />
            </div>

            <div>
              <label
                htmlFor="historySort"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Sort By
              </label>

              <select
                id="historySort"
                className={inputClass}
                value={draft.sort}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,

                    sort: event.target.value === "oldest"
                      ? "oldest"
                      : "newest",
                  }))
                }
              >
                <option value="newest">
                  Newest First
                </option>

                <option value="oldest">
                  Oldest First
                </option>
              </select>
            </div>

          </div>

          {filterError && (
            <p
              role="alert"
              className="text-sm text-red-600"
            >
              {filterError}
            </p>
          )}

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Apply Filters
            </button>

            <button
              type="button"
              onClick={handleClearFilters}
              className={buttonClass}
            >
              Clear Filters
            </button>

          </div>

        </form>
      </section>

      {/* Report History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Saved Reports
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {pagination?.total ?? 0}
              {" "}reports found
            </p>
          </div>

          <div className="flex items-center gap-3">

            <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
              {compareIds.length}/2 selected
            </span>

            {compareIds.length > 0 && (
              <button
                type="button"
                className={buttonClass}
                onClick={() =>
                  setCompareIds([])
                }
              >
                Clear Selection
              </button>
            )}

          </div>

        </div>

        <p className="mt-3 text-xs text-slate-500">
          Select two reports to compare their
          saved scores and identified skills.
        </p>

        {historyQuery.isPending && (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading analysis history...
          </p>
        )}

        {historyQuery.isError && (
          <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {getErrorMessage(
              historyQuery.error
            )}
          </p>
        )}

        {deleteMutation.isError && (
          <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {getErrorMessage(
              deleteMutation.error
            )}
          </p>
        )}

        {historyQuery.isSuccess &&
          reports.length === 0 && (
            <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">

              <p className="font-semibold text-slate-700">
                No analysis reports found
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Analyze a resume or adjust your search filters.
              </p>

            </div>
          )}

        {reports.length > 0 && (
          <div className="mt-6 overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">

                <tr>
                  <th className="p-3">
                    Compare
                  </th>

                  <th className="p-3">
                    Resume
                  </th>

                  <th className="p-3">
                    ATS Score
                  </th>

                  <th className="p-3">
                    Date (UTC)
                  </th>

                  <th className="p-3">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {reports.map((report) => {

                  const selected =
                    compareIds.includes(
                      report.id
                    );

                  const selectedIndex =
                    compareIds.indexOf(
                      report.id
                    );

                  return (
                    <tr
                      key={report.id}
                      className={
                        selected
                          ? "bg-primary-50/60"
                          : "hover:bg-slate-50"
                      }
                    >

                      <td className="p-3">

                        <div className="flex items-center gap-2">

                          <input
                            type="checkbox"
                            checked={selected}
                            aria-label={`Compare ${report.resumeName}`}
                            disabled={
                              !selected &&
                              compareIds.length >= 2
                            }
                            onChange={() =>
                              toggleComparison(
                                report.id
                              )
                            }
                            className="h-4 w-4 accent-primary-600"
                          />

                          {selected && (
                            <span className="text-xs font-medium text-primary-600">
                              {selectedIndex === 0
                                ? "A"
                                : "B"}
                            </span>
                          )}

                        </div>

                      </td>

                      <td className="p-3">

                        <p className="min-w-[160px] break-all font-medium text-slate-800">
                          {report.resumeName}
                        </p>

                      </td>

                      <td className="whitespace-nowrap p-3">

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          report.overallScore === null
                            ? "bg-slate-100 text-slate-600"
                            : report.overallScore >= 75
                              ? "bg-green-100 text-green-700"
                              : report.overallScore >= 50
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                        }`}>
                          {report.overallScore === null
                            ? "N/A"
                            : `${report.overallScore}%`}
                        </span>

                      </td>

                      <td className="whitespace-nowrap p-3 text-slate-500">

                        {new Date(
                          report.createdAt
                        ).toLocaleDateString(
                          "en-GB",
                          {
                            timeZone: "UTC",
                          }
                        )}

                      </td>

                      <td className="p-3">

                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            className={buttonClass}
                            onClick={() =>
                              setViewId(report.id)
                            }
                          >
                            View
                          </button>

                          <button
                            type="button"
                            disabled={
                              deleteMutation.isPending
                            }
                            onClick={() =>
                              handleDelete(report.id)
                            }
                            className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"
                          >
                            Delete
                          </button>

                        </div>

                      </td>
                    </tr>
                  );
                })}

              </tbody>
            </table>

          </div>
        )}

        {/* Pagination */}
        {pagination &&
          (
            pagination.totalPages > 1 ||
            params.page > 1
          ) && (

            <div className="mt-6 flex items-center justify-between gap-3">

              <button
                type="button"
                className={buttonClass}
                disabled={
                  params.page <= 1 ||
                  historyQuery.isFetching
                }
                onClick={() =>
                  setParams((current) => ({
                    ...current,
                    page: current.page - 1,
                  }))
                }
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {params.page}
                {pagination.totalPages > 0 &&
                  ` of ${pagination.totalPages}`}
              </span>

              <button
                type="button"
                className={buttonClass}
                disabled={
                  !pagination.hasNextPage ||
                  historyQuery.isFetching
                }
                onClick={() =>
                  setParams((current) => ({
                    ...current,
                    page: current.page + 1,
                  }))
                }
              >
                Next
              </button>

            </div>
          )}

      </section>

      {/* Comparison Section */}
      {compareIds.length === 2 && (
        <div>

          {comparisonQuery.isPending && (
            <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
              Loading comparison...
            </p>
          )}

          {comparisonQuery.isError && (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {getErrorMessage(
                comparisonQuery.error
              )}
            </p>
          )}

          {comparisonQuery.isSuccess && (
            <ReportComparison
              first={comparisonQuery.data.first}
              second={comparisonQuery.data.second}
              onClose={() =>
                setCompareIds([])
              }
            />
          )}

        </div>
      )}

      {/* Selected Report Detail */}
      {viewId && (
        <div>

          {reportQuery.isPending && (
            <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
              Loading analysis report...
            </p>
          )}

          {reportQuery.isError && (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {getErrorMessage(
                reportQuery.error
              )}
            </p>
          )}

          {reportQuery.isSuccess && (
            <AnalysisReportDetail
              report={reportQuery.data}
              onClose={() =>
                setViewId("")
              }
            />
          )}

        </div>
      )}

    </div>
  );
};

export default AnalysisHistoryPage;