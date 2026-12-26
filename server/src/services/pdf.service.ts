import { CanvasFactory } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

import { AppError } from "../utils/AppError.js";

import {
  MAX_RESUME_PAGES,
  MAX_RESUME_TEXT_LENGTH,
  MIN_RESUME_TEXT_LENGTH,
} from "../constants/resume.constants.js";

export interface ParsedPdf {
  text: string;
  pageCount: number;
  wordCount: number;
}

class PdfService {
  async extractText(
    buffer: Buffer
  ): Promise<ParsedPdf> {
    // Validate PDF file signature
    const signature = buffer
      .subarray(0, 5)
      .toString("ascii");

    if (signature !== "%PDF-") {
      throw new AppError(
        "The uploaded file is not a valid PDF",
        415
      );
    }

    const parser = new PDFParse({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
      CanvasFactory,
    });

    try {
      const info = await parser.getInfo({
        parsePageInfo: false,
      });

      const pageCount = info.total;

      if (
        pageCount < 1 ||
        pageCount > MAX_RESUME_PAGES
      ) {
        throw new AppError(
          `Resume must contain between 1 and ${MAX_RESUME_PAGES} pages`,
          422
        );
      }

      const result = await parser.getText();

      const text = result.pages
        .map((page) => page.text)
        .join("\n\n")
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const readableLength = text
        .replace(/\s/g, "")
        .length;

      if (
        readableLength <
        MIN_RESUME_TEXT_LENGTH
      ) {
        throw new AppError(
          "No sufficient text found. Please upload a text-based PDF instead of a scanned image.",
          422
        );
      }

      if (
        text.length > MAX_RESUME_TEXT_LENGTH
      ) {
        throw new AppError(
          "The extracted resume text is too large",
          422
        );
      }

      const wordCount = text
        .split(/\s+/)
        .filter(Boolean).length;

      return {
        text,
        pageCount,
        wordCount,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        "Unable to read this PDF. It may be corrupted or password protected.",
        422
      );
    } finally {
      await parser.destroy().catch(() => {
        console.error("PDF parser cleanup failed");
      });
    }
  }
}

export default new PdfService();