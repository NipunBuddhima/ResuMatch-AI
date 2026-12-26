import mongoose from "mongoose";

import Resume, {
  type IResume,
} from "../models/Resume.js";

import type {
  ResumeQuery,
} from "../validators/resume.validator.js";

import pdfService from "./pdf.service.js";

import { AppError } from "../utils/AppError.js";

import {
  MAX_RESUME_SIZE,
} from "../constants/resume.constants.js";

import Analysis from "../models/Analysis.js";

import JobMatch from "../models/jobMatch.model.js";

import {
  notifyUser,
} from "./notification.service.js";

import {
  validatePdfFile,
} from "../utils/pdfSafety.js";

import {
  assertDemoPdf,
} from "../utils/publicDemo.js";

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

type ResumeSummary = Pick<
  IResume,
  | "_id"
  | "originalName"
  | "mimeType"
  | "fileSize"
  | "pageCount"
  | "wordCount"
  | "status"
  | "createdAt"
  | "updatedAt"
>;

const formatResumeSummary = (
  resume: ResumeSummary
) => ({
  id: resume._id.toString(),

  originalName:
    resume.originalName,

  mimeType:
    resume.mimeType,

  fileSize:
    resume.fileSize,

  pageCount:
    resume.pageCount,

  wordCount:
    resume.wordCount,

  status:
    resume.status,

  createdAt:
    resume.createdAt,

  updatedAt:
    resume.updatedAt,
});

class ResumeService {
  async uploadResume(
    userId: string,
    file: Express.Multer.File
  ) {
    if (
  !file ||
  !Buffer.isBuffer(file.buffer) ||
  file.buffer.length === 0
) {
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

    validatePdfFile(file);

    assertDemoPdf(file.buffer);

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

    await notifyUser({
    userId: resume.userId,
    resourceId: resume._id,
    type: "resume_uploaded",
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
  if (
    !mongoose.isObjectIdOrHexString(resumeId)
  ) {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  await mongoose.connection.transaction(
    async (session) => {
      const result = await Resume.deleteOne(
        {
          _id: resumeId,
          userId,
        },
        {
          session,
        }
      );

      if (result.deletedCount !== 1) {
        throw new AppError(
          "Resume not found",
          404
        );
      }

      await Analysis.deleteMany(
        {
          resumeId,
          userId,
        },
        {
          session,
        }
      );

      await JobMatch.deleteMany(
      { resumeId, userId },
      { session }
    );
    }
  );
}

  async getAllResumes(
  userId: string,
  query: ResumeQuery
) {
  const filter = {
    userId,

    ...(query.search
      ? {
          originalName: new RegExp(
            query.search.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            ),
            "i"
          ),
        }
      : {}),

    ...(query.pages === "single"
      ? { pageCount: 1 }
      : {}),

    ...(query.pages === "multiple"
      ? { pageCount: { $gt: 1 } }
      : {}),
  };

  const sortOptions = {
    newest: {
      createdAt: -1,
      _id: -1,
    },

    oldest: {
      createdAt: 1,
      _id: 1,
    },

    name_asc: {
      originalName: 1,
      _id: 1,
    },

    name_desc: {
      originalName: -1,
      _id: -1,
    },

    size_desc: {
      fileSize: -1,
      _id: -1,
    },
  } as const;

  const [totalResumes, total] =
    await Promise.all([
      Resume.countDocuments({ userId }),

      Resume.countDocuments(filter),
    ]);

  const totalPages = Math.max(
    1,
    Math.ceil(total / query.limit)
  );

  const page = Math.min(
    query.page,
    totalPages
  );

  const skip = (page - 1) * query.limit;

  const resumes = await Resume.find(filter)
  .select(
    "_id originalName mimeType fileSize pageCount wordCount status createdAt updatedAt"
  )
  .sort(sortOptions[query.sort])
  .skip(skip)
  .limit(query.limit)
  .lean<ResumeSummary[]>();

  return {
    resumes: resumes.map(formatResumeSummary),

    totalResumes,

    pagination: {
      page,
      limit: query.limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

async renameResume(
  userId: string,
  resumeId: string,
  name: string
) {
  if (!mongoose.isObjectIdOrHexString(resumeId)) {
    throw new AppError(
      "Invalid resume ID",
      400
    );
  }

  const resume = await Resume.findOneAndUpdate(
    {
      _id: resumeId,
      userId,
    },
    {
      $set: {
        originalName: name,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!resume) {
    throw new AppError(
      "Resume not found",
      404
    );
  }

  return formatResumeSummary(resume);
}

async downloadResume(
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
  }).select("+fileData");

  if (!resume) {
    throw new AppError(
      "Resume not found",
      404
    );
  }

  if (!resume.fileData?.length) {
    throw new AppError(
      "Original PDF is unavailable",
      404
    );
  }

  return {
    filename: resume.originalName,
    fileData: Buffer.from(resume.fileData),
  };
}
}

export default new ResumeService();