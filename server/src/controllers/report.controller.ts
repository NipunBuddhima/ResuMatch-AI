import type {
  Request,
  Response,
} from "express";

import reportService from
  "../services/report.service.js";

import {
  asyncHandler,
} from "../utils/asyncHandler.js";

import {
  AppError,
} from "../utils/AppError.js";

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

const getReportId = (
  value: unknown
): string => {

  if (
    typeof value !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(value)
  ) {
    throw new AppError(
      "Invalid report ID",
      400
    );
  }

  return value;
};

const sendPdf = (
  res: Response,
  buffer: Buffer,
  filename: string
): void => {

  res.setHeader(
    "Content-Type",
    "application/pdf"
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}"`
  );

  res.setHeader(
    "Content-Length",
    String(buffer.length)
  );

  res.setHeader(
    "Cache-Control",
    "private, no-store"
  );

  res.status(200).send(buffer);
};

export const downloadAnalysisPdf =
  asyncHandler(
    async (
      req: Request,
      res: Response
    ) => {

      const userId =
        getUserId(req);

      const analysisId =
        getReportId(
          req.params.analysisId
        );

      const pdf =
        await reportService.generateAnalysisPdf(
          userId,
          analysisId
        );

      sendPdf(
        res,
        pdf,
        `resumatch-analysis-${analysisId}.pdf`
      );
    }
  );

export const downloadJobMatchPdf =
  asyncHandler(
    async (
      req: Request,
      res: Response
    ) => {

      const userId =
        getUserId(req);

      const matchId =
        getReportId(
          req.params.matchId
        );

      const pdf =
        await reportService.generateJobMatchPdf(
          userId,
          matchId
        );

      sendPdf(
        res,
        pdf,
        `resumatch-job-match-${matchId}.pdf`
      );
    }
  );