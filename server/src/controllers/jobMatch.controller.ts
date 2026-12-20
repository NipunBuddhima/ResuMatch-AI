import type { Request, Response } from "express";

import {
  createJobMatchSchema,
  jobMatchListSchema,
} from "../validators/jobMatch.validator.js";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import * as jobMatchService from "../services/jobMatch.service.js";

const getUserId = (req: Request): string => {
  if (!req.user?.id) {
    throw new AppError("Unauthorized", 401);
  }

  return req.user.id;
};

const getMatchId = (req: Request): string => {
  if (typeof req.params.id !== "string") {
    throw new AppError("Invalid job match ID", 400);
  }

  return req.params.id;
};

export const createMatch = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getUserId(req);

    const parsed = createJobMatchSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ??
          "Invalid request",
        400
      );
    }

    const match = await jobMatchService.createJobMatch(
      userId,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: "Job matching completed successfully",
      data: match,
    });
  }
);

export const getMatches = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getUserId(req);

    const parsed = jobMatchListSchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError("Invalid pagination parameters", 400);
    }

    const result = await jobMatchService.getJobMatches(
      userId,
      parsed.data.page,
      parsed.data.limit
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  }
);

export const getMatchById = asyncHandler(
  async (req: Request, res: Response) => {
    const match = await jobMatchService.getJobMatchById(
      getUserId(req),
      getMatchId(req)
    );

    res.status(200).json({
      success: true,
      data: match,
    });
  }
);

export const deleteMatch = asyncHandler(
  async (req: Request, res: Response) => {
    await jobMatchService.deleteJobMatch(
      getUserId(req),
      getMatchId(req)
    );

    res.status(200).json({
      success: true,
      message: "Job match report deleted successfully",
    });
  }
);