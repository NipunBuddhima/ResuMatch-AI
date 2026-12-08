import type {
  Request,
  Response,
} from "express";

import resumeService from "../services/resume.service.js";

import { AppError } from "../utils/AppError.js";

export const uploadResume = async (
  req: Request,
  res: Response
) => {
  if (!req.file) {
    throw new AppError(
      "Please select a PDF file",
      400
    );
  }

  const resume = await resumeService.uploadResume(
    req.user!.id,
    req.file
  );

  res.status(201).json({
    success: true,
    message:
      "Resume uploaded and processed successfully",
    data: resume,
  });
};

export const getResumeById = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.id;

  if (typeof resumeId !== "string") {
    throw new AppError("Invalid resume ID", 400);
  }

  const resume =
    await resumeService.getResumeById(
      req.user!.id,
      resumeId
    );

  res.status(200).json({
    success: true,
    data: resume,
  });
};

export const deleteResume = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.id;

  if (typeof resumeId !== "string") {
    throw new AppError("Invalid resume ID", 400);
  }

  await resumeService.deleteResume(
    req.user!.id,
    resumeId
  );

  res.status(200).json({
    success: true,
    message: "Resume deleted successfully",
  });
};