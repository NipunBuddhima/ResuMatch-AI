import mongoose, { Schema } from "mongoose";

import {
  MAX_RESUME_SIZE,
  MAX_RESUME_PAGES,
  MAX_RESUME_TEXT_LENGTH,
} from "../constants/resume.constants.js";

export interface IResume {
  _id: mongoose.Types.ObjectId;

  userId: mongoose.Types.ObjectId;

  originalName: string;
  mimeType: string;
  fileSize: number;

  fileData: Buffer;
  extractedText: string;

  pageCount: number;
  wordCount: number;

  status: "parsed";

  createdAt: Date;
  updatedAt: Date;

  analysisRevision: number;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    mimeType: {
      type: String,
      required: true,
      enum: ["application/pdf"],
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_RESUME_SIZE,
    },

    fileData: {
      type: Buffer,
      required: true,
      select: false,
    },

    extractedText: {
      type: String,
      required: true,
      maxlength: MAX_RESUME_TEXT_LENGTH,
      select: false,
    },

    pageCount: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_RESUME_PAGES,
    },

    wordCount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["parsed"],
      default: "parsed",
    },

    analysisRevision: {
  type: Number,
  default: 0,
},

  },
  {
    timestamps: true,
  }
);

resumeSchema.index({
  userId: 1,
  createdAt: -1,
});

const Resume = mongoose.model<IResume>(
  "Resume",
  resumeSchema
);

export default Resume;