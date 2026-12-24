import { extname } from "node:path";

import {
  AppError,
} from "./AppError.js";

export const MAX_PDF_BYTES =
  5 * 1024 * 1024;

interface UploadedPdf {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

export const validatePdfFile = (
  file: UploadedPdf
): void => {
  const extension = extname(
    file.originalname
  ).toLowerCase();

  if (extension !== ".pdf") {
    throw new AppError(
      "Only PDF files are allowed",
      400
    );
  }

  if (
    file.mimetype !== "application/pdf"
  ) {
    throw new AppError(
      "Invalid PDF content type",
      400
    );
  }

  if (
    !Buffer.isBuffer(file.buffer) ||
    file.buffer.length === 0
  ) {
    throw new AppError(
      "PDF file is empty or invalid",
      400
    );
  }

  if (
    file.size > MAX_PDF_BYTES ||
    file.buffer.length > MAX_PDF_BYTES
  ) {
    throw new AppError(
      "PDF file must not exceed 5 MB",
      413
    );
  }

  const signature = file.buffer
    .subarray(0, 5)
    .toString("ascii");

  if (signature !== "%PDF-") {
    throw new AppError(
      "The uploaded file is not a valid PDF",
      400
    );
  }
};