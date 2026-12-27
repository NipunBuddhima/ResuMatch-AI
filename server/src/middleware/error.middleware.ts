import type {
  ErrorRequestHandler,
} from "express";

import mongoose from "mongoose";
import multer from "multer";

import { ZodError } from "zod";

import {
  AppError,
} from "../utils/AppError.js";

interface FieldError {
  field: string;
  message: string;
}

export const errorHandler:
  ErrorRequestHandler = (
    error: unknown,
    _req,
    res,
    next
  ) => {
            if (
  _req.originalUrl.startsWith("/api/reports/") &&
  error instanceof Error
) {
  console.error("[PDF Report Error]", {
    name: error.name,
    message: error.message,
    stack: error.stack,
  });
}

    if (res.headersSent) {
      next(error);
      return;
    }

    let statusCode = 500;

    let message =
      "Internal server error";

    let validationErrors:
      FieldError[] | undefined;

    const requestId =
      typeof res.locals.requestId === "string"
        ? res.locals.requestId
        : undefined;

    const details =
      typeof error === "object" &&
      error !== null
        ? error as {
            code?: unknown;
            type?: unknown;
          }
        : {};

    // Multer upload errors
    if (
      error instanceof multer.MulterError
    ) {
      if (
        error.code === "LIMIT_FILE_SIZE"
      ) {
        statusCode = 413;

        message =
          "File size must not exceed the allowed limit";
      } else {
        statusCode = 400;

        message =
          "Invalid upload. Please send one PDF file using the resume field.";
      }
    }

    // Zod validation errors
    else if (
      error instanceof ZodError
    ) {
      statusCode = 400;

      message = "Validation failed";

      validationErrors =
        error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        }));
    }

    // Expected application errors
    else if (
      error instanceof AppError
    ) {
      if (
        Number.isInteger(
          error.statusCode
        ) &&
        error.statusCode >= 400 &&
        error.statusCode <= 599
      ) {
        statusCode =
          error.statusCode;

        message =
          error.message;
      }
    }

    // Invalid MongoDB IDs
    else if (
      error instanceof
        mongoose.Error.CastError
    ) {
      statusCode = 400;

      message =
        "Invalid resource identifier";
    }

    // Invalid MongoDB data
    else if (
      error instanceof
        mongoose.Error.ValidationError
    ) {
      statusCode = 400;

      message =
        "Invalid resource data";
    }

    // Duplicate database records
    else if (
      details.code === 11000
    ) {
      statusCode = 409;

      message =
        "Resource already exists";
    }

    // Invalid JSON
    else if (
      details.type === "entity.parse.failed"
    ) {
      statusCode = 400;

      message =
        "Invalid JSON request";
    }

    // Request body too large
    else if (
      details.type === "entity.too.large"
    ) {
      statusCode = 413;

      message =
        "Request body is too large";
    }

    // Structured error logging
    if (statusCode >= 500) {
      console.error(
        JSON.stringify({
          timestamp:
            new Date().toISOString(),

          event: "request_error",

          requestId,

          statusCode,

          errorType:
            error instanceof Error
              ? error.name
              : "UnknownError",
        })
      );
    }

    // Send safe error response
    res.status(statusCode).json({
      success: false,

      message,

      requestId,

      ...(validationErrors
        ? {
            errors:
              validationErrors,
          }
        : {}),
    });
  };