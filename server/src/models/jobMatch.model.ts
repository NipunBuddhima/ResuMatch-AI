import mongoose, { Schema, type Types } from "mongoose";
import type {
  MatchedRequirement,
} from "../types/jobMatch.types.js";

export interface IJobMatch {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  resumeId: Types.ObjectId;

  jobTitle: string;
  jobDescription: string;

  matchScore: number;

  requirements: MatchedRequirement[];
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];

  provider: string;
  model: string;
  consentAt: Date;
  dataMode: "synthetic" | "paid";

  createdAt: Date;
  updatedAt: Date;
}

const requirementSchema = new Schema<MatchedRequirement>(
  {
    skill: {
      type: String,
      required: true,
    },

    priority: {
      type: String,
      enum: ["required", "preferred", "unspecified"],
      required: true,
    },

    evidence: {
      type: String,
      required: true,
    },

    matched: {
      type: Boolean,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const jobMatchSchema = new Schema<IJobMatch>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },

    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    jobDescription: {
      type: String,
      required: true,
      maxlength: 12000,
      select: false,
    },

    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    requirements: {
      type: [requirementSchema],
      required: true,
    },

    matchedSkills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    recommendations: {
      type: [String],
      default: [],
    },

    provider: {
      type: String,
      required: true,
    },

    model: {
      type: String,
      required: true,
    },

    consentAt: {
      type: Date,
      required: true,
    },

    dataMode: {
      type: String,
      enum: ["synthetic", "paid"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

jobMatchSchema.index({
  userId: 1,
  createdAt: -1,
});

jobMatchSchema.index({
  userId: 1,
  resumeId: 1,
});

const JobMatch = mongoose.model<IJobMatch>(
  "JobMatch",
  jobMatchSchema
);

export default JobMatch;