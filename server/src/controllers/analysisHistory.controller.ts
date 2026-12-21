import type {
  Request,
  Response,
} from "express";

import analysisHistoryService from
  "../services/analysisHistory.service.js";

import {
  historyQuerySchema,
} from "../validators/analysisHistory.validator.js";

import { AppError } from "../utils/AppError.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

const getUserId = (
  req: Request
): string => {
  if (!req.user?.id) {
    throw new AppError(
      "Unauthorized",
      401
    );
  }

  return req.user.id;
};

const getAnalysisId = (
  req: Request
): string => {
  if (typeof req.params.id !== "string") {
    throw new AppError(
      "Invalid analysis ID",
      400
    );
  }

  return req.params.id;
};

export const getHistory = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getUserId(req);

    const parsed =
      historyQuerySchema.safeParse(
        req.query
      );

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ??
        "Invalid query parameters",
        400
      );
    }

    const result =
      await analysisHistoryService.getHistory(
        userId,
        parsed.data
      );

    res.status(200).json({
      success: true,
      data: result,
    });
  }
);

export const getReportById = asyncHandler(
  async (req: Request, res: Response) => {
    const report =
      await analysisHistoryService.getReportById(
        getUserId(req),
        getAnalysisId(req)
      );

    res.status(200).json({
      success: true,
      data: report,
    });
  }
);

export const deleteReport = asyncHandler(
  async (req: Request, res: Response) => {
    await analysisHistoryService.deleteReport(
      getUserId(req),
      getAnalysisId(req)
    );

    res.status(200).json({
      success: true,
      message:
        "Analysis report deleted successfully",
    });
  }
);