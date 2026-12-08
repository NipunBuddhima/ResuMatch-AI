import multer from "multer";

import rateLimit from "express-rate-limit";

import {
  MAX_RESUME_SIZE,
  ALLOWED_RESUME_MIME_TYPE,
} from "../constants/resume.constants.js";

import { AppError } from "../utils/AppError.js";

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

const storage = multer.memoryStorage();

export const resumeUpload = multer({
  storage,

  limits: {
    fileSize: MAX_RESUME_SIZE,
    files: 1,
    fields: 0,
    parts: 1,
  },

  fileFilter: (_req, file, callback) => {
    const isPdfExtension =
      file.originalname
        .toLowerCase()
        .endsWith(".pdf");

    const isPdfMimeType =
      file.mimetype === ALLOWED_RESUME_MIME_TYPE;

    if (!isPdfExtension || !isPdfMimeType) {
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