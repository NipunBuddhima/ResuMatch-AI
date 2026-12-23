import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";

import { errorHandler } from "./middleware/error.middleware.js";
import { AppError } from "./utils/AppError.js";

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

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(morgan("dev"));

// Prevent browser requests from untrusted origins
app.use("/api/auth", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  if (
    req.method === "POST" &&
    req.headers.origin &&
    req.headers.origin !== env.CLIENT_URL
  ) {
    return next(
      new AppError("Untrusted request origin", 403)
    );
  }

  next();
});

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ResuMatch AI API is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use(
  [
    "/api/users",
    "/api/dashboard",
    "/api/resumes",
    "/api/analysis",
    "/api/job-matches",
    "/api/ai",
    "/api/reports",
  ],
  (_req, res, next) => {
    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    next();
  }
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/analysis/history",analysisHistoryRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/job-matches", jobMatchRoutes);
app.use( "/api/ai", resumeImprovementRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use( "/api/notifications", notificationRoutes);

app.use((_req, _res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;