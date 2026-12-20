import type {
  Request,
  Response,
} from "express";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import type {
  ImprovementMode,
} from "../types/resumeImprovement.types.js";

import {
  rewriteRequestSchema,
  keywordRequestSchema,
} from "../validators/resumeImprovement.validator.js";

import {
  improveResumeContent,
  generateKeywordSuggestions,
} from "../services/resumeImprovement.service.js";

const getUserId = (req: Request): string => {
  if (!req.user?.id) {
    throw new AppError(
      "Unauthorized",
      401
    );
  }

  return req.user.id;
};

const createRewriteHandler = (
  mode: ImprovementMode
) => {
  return asyncHandler(
    async (req: Request, res: Response) => {
      const userId = getUserId(req);

      const parsed =
        rewriteRequestSchema.safeParse(req.body);

      if (!parsed.success) {
        throw new AppError(
          parsed.error.issues[0]?.message ??
          "Invalid request",
          400
        );
      }

      const result = await improveResumeContent(
        userId,
        mode,
        parsed.data
      );

      res.status(200).json({
        success: true,
        message: "Resume content improved successfully",
        data: result,
      });
    }
  );
};

export const improveSummary =
  createRewriteHandler("summary");

export const improveBullet =
  createRewriteHandler("bullet");

export const improveProject =
  createRewriteHandler("project");

export const suggestKeywords = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getUserId(req);

    const parsed =
      keywordRequestSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ??
        "Invalid request",
        400
      );
    }

    const result = await generateKeywordSuggestions(
      userId,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Keyword suggestions generated successfully",
      data: result,
    });
  }
);