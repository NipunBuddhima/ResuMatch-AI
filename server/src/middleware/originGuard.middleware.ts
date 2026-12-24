import type {
  RequestHandler,
} from "express";

import {
  clientOrigin,
} from "../config/security.js";

import {
  AppError,
} from "../utils/AppError.js";

const safeMethods =
  new Set(["GET", "HEAD", "OPTIONS"]);

const getRefererOrigin = (
  referer?: string
): string | null => {
  if (!referer) {
    return null;
  }

  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
};

// Reject browser mutations from untrusted origins
export const rejectUntrustedMutationOrigin:
  RequestHandler = (req, _res, next) => {
    if (safeMethods.has(req.method)) {
      next();
      return;
    }

    const origin = req.get("Origin");

    if (
      origin !== undefined &&
      origin !== clientOrigin
    ) {
      next(
        new AppError(
          "Request origin is not allowed",
          403
        )
      );

      return;
    }

    next();
  };

// Require a trusted browser origin for auth session operations
export const requireTrustedOrigin:
  RequestHandler = (req, _res, next) => {
    if (safeMethods.has(req.method)) {
      next();
      return;
    }

    const origin =
      req.get("Origin") ??
      getRefererOrigin(
        req.get("Referer")
      );

    if (origin !== clientOrigin) {
      next(
        new AppError(
          "Trusted request origin is required",
          403
        )
      );

      return;
    }

    next();
  };