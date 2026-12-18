import type {
  Request,
  Response,
} from "express";

import analysisService from
  "../services/analysis.service.js";

import {
  createAnalysisSchema,
} from "../validators/analysis.validator.js";

import { AppError } from "../utils/AppError.js";

export const analyzeResume = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.resumeId;

  if (typeof resumeId !== "string") {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  const data =
    createAnalysisSchema.parse(req.body);

  const result =
    await analysisService.analyzeResume(
      req.user!.id,
      resumeId,
      data.synthetic
    );

  res.status(result.created ? 201 : 200).json({
    success: true,

    message: result.created
      ? "Resume analyzed successfully"
      : "Existing analysis retrieved",

    data: result.analysis,
  });
};

export const getAnalysisByResume = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.resumeId;

  if (typeof resumeId !== "string") {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  const analysis =
    await analysisService.getAnalysisByResume(
      req.user!.id,
      resumeId
    );

  res.status(200).json({
    success: true,
    data: analysis,
  });
};

export const getAnalysisById = async (
  req: Request,
  res: Response
) => {
  const analysisId = req.params.id;

  if (typeof analysisId !== "string") {
    throw new AppError(
      "Invalid analysis ID",
      400
    );
  }

  const analysis =
    await analysisService.getAnalysisById(
      req.user!.id,
      analysisId
    );

  res.status(200).json({
    success: true,
    data: analysis,
  });
};