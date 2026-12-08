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