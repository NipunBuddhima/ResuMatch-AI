import mongoose from "mongoose";

import JobMatch from "../models/jobMatch.model.js";
import Resume from "../models/Resume.js";

import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

import {
  calculateJobMatch,
} from "../utils/jobMatchScore.js";

import {
  extractJobRequirements,
} from "./jobRequirements.service.js";

import type {
  CreateJobMatchInput,
} from "../validators/jobMatch.validator.js";

import {
  notifyUser,
} from "./notification.service.js";

import {
  assertDemoResumeText,
  assertDemoJobDescription,
  replayDemo,
} from "../utils/publicDemo.js";

const activeRequests = new Set<string>();

// =========================================
// CREATE JOB MATCH
// =========================================

export const createJobMatch = async (
  userId: string,
  input: CreateJobMatchInput
) => {
  // Validate AI data mode

  if (env.AI_DATA_MODE === "synthetic") {
    if (
      env.NODE_ENV === "production" &&
      !env.PUBLIC_DEMO_MODE
    ) {
      throw new AppError(
        "Synthetic AI mode is unavailable in production",
        503
      );
    }

    if (!input.synthetic) {
      throw new AppError(
        "Only fictional job descriptions are allowed in synthetic mode",
        400
      );
    }
  }

  // Prevent concurrent requests

  if (activeRequests.has(userId)) {
    throw new AppError(
      "A job match request is already in progress",
      409
    );
  }

  activeRequests.add(userId);

  try {
    // Find user-owned resume

    const resume = await Resume.findOne({
      _id: input.resumeId,
      userId,
    }).select("+extractedText");

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    if (!resume.extractedText?.trim()) {
      throw new AppError(
        "Resume has no extracted text",
        422
      );
    }

    // =========================================
    // Sprint 18 - Public Demo Validation
    // =========================================

    assertDemoResumeText(resume.extractedText);

    assertDemoJobDescription(input.jobDescription);

    const consentAt = new Date();

    // =========================================
    // Sprint 18 - AI Response Replay
    // =========================================

    const aiResult = await replayDemo(
      "job-requirements",
      [input.jobDescription],
      () => extractJobRequirements(
        input.jobDescription
      )
    );

    // Calculate job matching score

    const result = calculateJobMatch(
      resume.extractedText,
      aiResult.requirements
    );

    // =========================================
    // Save Report Using MongoDB Transaction
    // =========================================

    const jobMatch =
      await mongoose.connection.transaction(
        async (session) => {
          const updatedResume =
            await Resume.updateOne(
              {
                _id: input.resumeId,
                userId,
              },
              {
                $inc: {
                  analysisRevision: 1,
                },
              },
              {
                session,
                timestamps: false,
              }
            );

          if (updatedResume.matchedCount !== 1) {
            throw new AppError(
              "Resume not found",
              404
            );
          }

          const [savedMatch] =
            await JobMatch.create(
              [
                {
                  userId,

                  resumeId: input.resumeId,

                  jobTitle: input.jobTitle,

                  jobDescription: input.jobDescription,

                  ...result,

                  provider: "gemini",

                  model: aiResult.model,

                  consentAt,

                  dataMode: env.AI_DATA_MODE,
                },
              ],
              { session }
            );

          return savedMatch!;
        }
      );

    // =========================================
    // Sprint 14 - Notification
    // =========================================

    await notifyUser({
      userId,
      resourceId: jobMatch._id,
      type: "job_match_completed",
    });

    return jobMatch;

  } finally {
    activeRequests.delete(userId);
  }
};

// =========================================
// GET ALL JOB MATCHES
// =========================================

export const getJobMatches = async (
  userId: string,
  page: number,
  limit: number
) => {
  const filter = { userId };

  const skip = (page - 1) * limit;

  const [matches, total] = await Promise.all([
    JobMatch.find(filter)
      .select(
        "resumeId jobTitle matchScore createdAt"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    JobMatch.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(
    total / limit
  );

  return {
    matches,

    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

// =========================================
// GET JOB MATCH BY ID
// =========================================

export const getJobMatchById = async (
  userId: string,
  matchId: string
) => {
  if (
    !mongoose.isObjectIdOrHexString(matchId)
  ) {
    throw new AppError(
      "Invalid job match ID",
      400
    );
  }

  const match = await JobMatch.findOne({
    _id: matchId,
    userId,
  })
    .select("+jobDescription")
    .lean();

  if (!match) {
    throw new AppError(
      "Job match report not found",
      404
    );
  }

  return match;
};

// =========================================
// DELETE JOB MATCH
// =========================================

export const deleteJobMatch = async (
  userId: string,
  matchId: string
) => {
  if (
    !mongoose.isObjectIdOrHexString(matchId)
  ) {
    throw new AppError(
      "Invalid job match ID",
      400
    );
  }

  const result = await JobMatch.deleteOne({
    _id: matchId,
    userId,
  });

  if (result.deletedCount !== 1) {
    throw new AppError(
      "Job match report not found",
      404
    );
  }
};