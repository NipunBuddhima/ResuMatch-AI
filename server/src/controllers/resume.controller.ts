import type {
  Request,
  Response,
} from "express";

import {
  resumeQuerySchema,
  renameResumeSchema,
} from "../validators/resume.validator.js";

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

export const getAllResumes = async (
  req: Request,
  res: Response
) => {
  const query = resumeQuerySchema.parse(
    req.query
  );

  const result =
    await resumeService.getAllResumes(
      req.user!.id,
      query
    );

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const renameResume = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.id;

  if (typeof resumeId !== "string") {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  const { name } =
    renameResumeSchema.parse(req.body);

  const resume =
    await resumeService.renameResume(
      req.user!.id,
      resumeId,
      name
    );

  res.status(200).json({
    success: true,
    message: "Resume renamed successfully",
    data: resume,
  });
};

export const downloadResume = async (
  req: Request,
  res: Response
) => {
  const resumeId = req.params.id;

  if (typeof resumeId !== "string") {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  const result =
    await resumeService.downloadResume(
      req.user!.id,
      resumeId
    );

  res.attachment(result.filename);

  res.type("application/pdf");

  res.setHeader(
    "X-Content-Type-Options",
    "nosniff"
  );

  res.status(200).send(result.fileData);
};