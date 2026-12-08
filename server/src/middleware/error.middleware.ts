import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import multer from "multer";

export const errorHandler = (

  
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {

  if (error instanceof multer.MulterError) {
  if (error.code === "LIMIT_FILE_SIZE") {
    res.status(413).json({
      success: false,
      message: "File size must not exceed 5 MB",
    });

    return;
  }

  res.status(400).json({
    success: false,
    message:
      "Invalid upload. Please send one PDF file using the resume field.",
  });

  return;
}

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });

    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    res.status(409).json({
      success: false,
      message: "An account with this email already exists",
    });

    return;
  }

  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};