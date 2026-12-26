/// <reference path="./types/express.d.ts" />
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { connectDB } from "./config/database.js";

import { errorHandler } from "./middleware/error.middleware.js";
import { AppError } from "./utils/AppError.js";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import analysisRoutes from "./routes/analysis.routes.js";
import jobMatchRoutes from "./routes/jobMatch.routes.js";
import resumeImprovementRoutes from "./routes/resumeImprovement.routes.js";
import analysisHistoryRoutes from "./routes/analysisHistory.routes.js";
import reportRoutes from "./routes/report.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import healthRoutes from "./routes/health.routes.js";
import path from "node:path";
import { existsSync } from "node:fs";
import {
  clientOrigin,
  isProduction,
  validateProductionConfig,
} from "./config/security.js";

import {
  requestContext,
} from "./middleware/requestContext.middleware.js";

import {
  rejectUntrustedMutationOrigin,
  requireTrustedOrigin,
} from "./middleware/originGuard.middleware.js";

import {
  apiRateLimiter,
} from "./middleware/rateLimiter.middleware.js";

const app = express();

// Validate production configuration
validateProductionConfig();

// Disable Express information header
app.disable("x-powered-by");

// Request ID and structured logging
app.use(requestContext);

// Security headers
app.use(
  helmet({
    strictTransportSecurity: isProduction
      ? {
          maxAge: 31536000,
          includeSubDomains: false,
        }
      : false,
  })
);

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      callback(
        null,
        origin === undefined ||
          origin === clientOrigin
      );
    },

    credentials: true,

    exposedHeaders: [
      "X-Request-Id",
    ],
  })
);

// Public health checks
app.use("/health", healthRoutes);

// Prevent caching private API data
app.use("/api", (_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

if (
  process.env.RENDER === "true" ||
  process.env.VERCEL === "1"
) {
  app.set("trust proxy", 1);
}

// Global API rate limiting
app.use("/api", apiRateLimiter);

// Reject untrusted browser mutations
app.use(
  "/api",
  rejectUntrustedMutationOrigin
);

// Protect cookie-based authentication
app.use(
  [
    "/api/auth/login",
    "/api/auth/refresh",
    "/api/auth/logout",
  ],
  requireTrustedOrigin
);

// Request body parsing
app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "100kb",
  })
);

// Cookie parsing
app.use(cookieParser());

// API root
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message:
      "ResuMatch AI API is running",
  });
});

// Ensure MongoDB is connected before API requests
app.use("/api", async (_req, _res, next) => {
  try {
    await connectDB();

    next();
  } catch {
    next(
      new AppError(
        "Database temporarily unavailable",
        503
      )
    );
  }
});

// Existing health endpoint
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp:
      new Date().toISOString(),
  });
});

// REST API routes
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/resumes",
  resumeRoutes
);

// History routes must come before analysis routes
app.use(
  "/api/analysis/history",
  analysisHistoryRoutes
);

app.use(
  "/api/analysis",
  analysisRoutes
);

app.use(
  "/api/job-matches",
  jobMatchRoutes
);

app.use(
  "/api/ai",
  resumeImprovementRoutes
);

app.use(
  "/api/reports",
  reportRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/notifications",
  notificationRoutes
);

const publicDirectory = path.resolve(
  process.cwd(),
  "public",
);

const indexFile = path.join(
  publicDirectory,
  "index.html",
);

if (
  env.NODE_ENV === "production" &&
  existsSync(indexFile)
) {
  app.use(
    express.static(publicDirectory, {
      index: false,
      maxAge: 0,
    }),
  );

  app.get(/.*/, (req, res, next) => {
    const requestPath = req.path;

    if (
      requestPath === "/api" ||
      requestPath.startsWith("/api/") ||
      requestPath === "/health" ||
      requestPath.startsWith("/health/") ||
      path.extname(requestPath) ||
      !req.accepts("html")
    ) {
      return next();
    }

    res.setHeader(
      "Cache-Control",
      "no-cache",
    );

    res.sendFile(indexFile);
  });
}

// 404 handler
app.use((_req, _res, next) => {
  next(
    new AppError(
      "Route not found",
      404
    )
  );
});

// Global error handler
app.use(errorHandler);

export default app;