import mongoose, { Schema } from "mongoose";

import type {
  AnalysisFeedback,
} from "../validators/analysis.validator.js";

import type {
  AIUsage,
} from "../services/ai/ai-provider.js";

import type {
  ScoreReport,
} from "../types/scoring.types.js";

export interface IAnalysis {
  _id: mongoose.Types.ObjectId;

  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;

  provider: string;
  model: string;
  promptVersion: string;

  status: "completed";

  feedback: AnalysisFeedback;

  usage: AIUsage;

  consentAt: Date;
  dataMode: "synthetic" | "paid";

  overallScore: number | null;

  scoreReport?: ScoreReport;

  createdAt: Date;
  updatedAt: Date;
}

const suggestionSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      required: true,
    },
  },
  {
    _id: false,
  }
);

const analysisSchema = new Schema<IAnalysis>(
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

    provider: {
      type: String,
      required: true,
    },

    model: {
      type: String,
      required: true,
    },

    promptVersion: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["completed"],
      default: "completed",
    },

    feedback: {
      summary: {
        type: String,
        required: true,
      },

      strengths: [String],

      weaknesses: [String],

      technicalSkills: [String],

      softSkills: [String],

      detectedSections: [String],

      missingSections: [String],

      suggestions: [suggestionSchema],
    },

    usage: {
      inputTokens: {
        type: Number,
        default: null,
      },

      outputTokens: {
        type: Number,
        default: null,
      },

      totalTokens: {
        type: Number,
        default: null,
      },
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

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    scoreReport: {
    type: Schema.Types.Mixed,
    default: undefined,
  },
  },
  {
    timestamps: true,
  }
);

analysisSchema.index(
  {
    userId: 1,
    resumeId: 1,
  },
  {
    unique: true,
  }
);

analysisSchema.index({
  userId: 1,
  createdAt: -1,
});

const Analysis = mongoose.model<IAnalysis>(
  "Analysis",
  analysisSchema
);

export default Analysis;