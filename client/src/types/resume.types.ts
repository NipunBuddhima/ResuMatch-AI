export interface Resume {
  id: string;

  originalName: string;
  mimeType: string;
  fileSize: number;

  pageCount: number;
  wordCount: number;

  status: "parsed";

  extractedText: string;

  createdAt: string;
  updatedAt: string;

}

export type ResumeSummary = Omit<
  Resume,
  "extractedText"
>;

export type ResumeSort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "size_desc";

export type ResumePageFilter =
  | "all"
  | "single"
  | "multiple";

export interface ResumeQueryParams {
  page: number;
  limit: number;
  search: string;
  sort: ResumeSort;
  pages: ResumePageFilter;
}

export interface ResumePaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ResumeListResponse {
  resumes: ResumeSummary[];
  totalResumes: number;
  pagination: ResumePaginationData;
}