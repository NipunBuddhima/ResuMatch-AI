import mongoose from "mongoose";

import Resume, {
  type IResume,
} from "../models/Resume.js";

import pdfService from "./pdf.service.js";

import { AppError } from "../utils/AppError.js";

import {
  MAX_RESUME_SIZE,
} from "../constants/resume.constants.js";

const formatResume = (resume: IResume) => ({
  id: resume._id.toString(),

  originalName: resume.originalName,
  mimeType: resume.mimeType,
  fileSize: resume.fileSize,

  pageCount: resume.pageCount,
  wordCount: resume.wordCount,

  status: resume.status,

  extractedText: resume.extractedText,

  createdAt: resume.createdAt,
  updatedAt: resume.updatedAt,
});

class ResumeService {
  async uploadResume(
    userId: string,
    file: Express.Multer.File
  ) {
    if (!file || !file.buffer.length) {
      throw new AppError(
        "Please upload a PDF resume",
        400
      );
    }

    if (file.size > MAX_RESUME_SIZE) {
      throw new AppError(
        "File size must not exceed 5 MB",
        413
      );
    }

    const originalName = file.originalname
      .split(/[\\/]/)
      .pop()
      ?.replace(/[\u0000-\u001f\u007f]/g, "")
      .trim();

    if (
      !originalName ||
      originalName.length > 255
    ) {
      throw new AppError(
        "Invalid file name",
        400
      );
    }

    // Extract PDF text before saving
    const parsed = await pdfService.extractText(
      file.buffer
    );

    const resume = await Resume.create({
      userId: new mongoose.Types.ObjectId(userId),

      originalName,
      mimeType: "application/pdf",
      fileSize: file.size,

      fileData: file.buffer,
      extractedText: parsed.text,

      pageCount: parsed.pageCount,
      wordCount: parsed.wordCount,

      status: "parsed",
    });

    return formatResume(resume);
  }

  async getResumeById(
    userId: string,
    resumeId: string
  ) {
    if (!mongoose.isObjectIdOrHexString(resumeId)) {
      throw new AppError(
        "Invalid resume ID",
        400
      );
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      userId,
    }).select("+extractedText");

    if (!resume) {
      throw new AppError(
        "Resume not found",
        404
      );
    }

    return formatResume(resume);
  }

  async deleteResume(
    userId: string,
    resumeId: string
  ) {
    if (!mongoose.isObjectIdOrHexString(resumeId)) {
      throw new AppError(
        "Invalid resume ID",
        400
      );
    }

    const resume = await Resume.findOneAndDelete({
      _id: resumeId,
      userId,
    });

    if (!resume) {
      throw new AppError(
        "Resume not found",
        404
      );
    }
  }
}

export default new ResumeService();