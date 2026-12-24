import multer from "multer";
import rateLimit from "express-rate-limit";

import {
  MAX_RESUME_SIZE,
  ALLOWED_RESUME_MIME_TYPE,
} from "../constants/resume.constants.js";

import {
  AppError,
} from "../utils/AppError.js";

import {
  MAX_PDF_BYTES,
} from "../utils/pdfSafety.js";

// Effective upload size limit
const uploadSizeLimit = Math.min(
  MAX_RESUME_SIZE,
  MAX_PDF_BYTES
);

// IP-based upload rate limiter
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    message:
      "Too many upload requests. Please try again later.",
  },
});

// Store files temporarily in memory
const storage = multer.memoryStorage();

// Resume upload middleware
export const resumeUpload = multer({
  storage,

  limits: {
    fileSize: uploadSizeLimit,

    files: 1,

    fields: 10,

    parts: 11,
  },

  fileFilter: (_req, file, callback) => {
    const isPdfExtension =
      file.originalname
        .toLowerCase()
        .endsWith(".pdf");

    const isPdfMimeType =
      file.mimetype ===
      ALLOWED_RESUME_MIME_TYPE;

    if (
      !isPdfExtension ||
      !isPdfMimeType
    ) {
      return callback(
        new AppError(
          "Only PDF files are allowed",
          415
        )
      );
    }

    callback(null, true);
  },
});