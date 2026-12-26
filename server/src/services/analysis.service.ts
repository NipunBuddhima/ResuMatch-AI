import mongoose from "mongoose";

import Analysis, {
  type IAnalysis,
} from "../models/Analysis.js";

import Resume from "../models/Resume.js";

import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

import {
  AI_PROMPT_VERSION,
  MAX_AI_INPUT_LENGTH,
} from "../constants/analysis.constants.js";

import geminiProvider from "./ai/gemini.provider.js";

import type {
  AIProvider,
} from "./ai/ai-provider.js";

import scoringService from "./scoring.service.js";

import {
  notifyUser,
} from "./notification.service.js";

import {
  assertDemoResumeText,
  replayDemo,
} from "../utils/publicDemo.js";

const formatAnalysis = (
  analysis: IAnalysis
) => ({
  id: analysis._id.toString(),

  resumeId: analysis.resumeId.toString(),

  provider: analysis.provider,
  model: analysis.model,

  promptVersion: analysis.promptVersion,

  status: analysis.status,

  feedback: analysis.feedback,
  usage: analysis.usage,

  overallScore:
  analysis.overallScore ?? null,

scoreReport:
  analysis.scoreReport ?? null,

  createdAt: analysis.createdAt,
  updatedAt: analysis.updatedAt,
});

class AnalysisService {
  private readonly activeUsers =
    new Set<string>();

  constructor(
    private readonly provider: AIProvider
  ) {}

  async analyzeResume(
    userId: string,
    resumeId: string,
    synthetic: boolean
  ) {
    if (
      !mongoose.isObjectIdOrHexString(resumeId)
    ) {
      throw new AppError(
        "Invalid resume ID",
        400
      );
    }

    const existingAnalysis =
      await Analysis.findOne({
        userId,
        resumeId,
      });

    if (existingAnalysis) {
      return {
        created: false,
        analysis: formatAnalysis(
          existingAnalysis
        ),
      };
    }

    if (
      env.NODE_ENV === "production" &&
      env.AI_DATA_MODE === "synthetic" &&
      !env.PUBLIC_DEMO_MODE
    ) {
      throw new AppError(
        "Synthetic AI mode is unavailable in production.",
        503
      );
    }

    if (
      env.AI_DATA_MODE === "synthetic" &&
      !synthetic
    ) {
      throw new AppError(
        "Development AI analysis requires a fictional test resume without personal information",
        400
      );
    }

    if (this.activeUsers.has(userId)) {
      throw new AppError(
        "An analysis is already being processed for your account",
        409
      );
    }

    const consentAt = new Date();

    this.activeUsers.add(userId);

    try {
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

      const resumeText =
        resume.extractedText?.trim();

      if (!resumeText) {
        throw new AppError(
          "Resume text is unavailable",
          422
        );
      }

      if (
        resumeText.length > MAX_AI_INPUT_LENGTH
      ) {
        throw new AppError(
          "Resume text exceeds the AI analysis limit",
          422
        );
      }

      // Recheck before calling the paid/external API.
      const cachedAnalysis =
        await Analysis.findOne({
          userId,
          resumeId,
        });

      if (cachedAnalysis) {
        return {
          created: false,
          analysis: formatAnalysis(
            cachedAnalysis
          ),
        };
      }

      const scoreReport =
  scoringService.calculateScore(
    resumeText
  );

      assertDemoResumeText(resumeText);

const result = await replayDemo(
  "analysis",
  [resumeText],
  () => this.provider.analyzeResume(resumeText),
);
      // The external AI request is kept outside
      // the database transaction.
      const saved =
        await mongoose.connection.transaction(
          async (session) => {
            const currentAnalysis =
              await Analysis.findOne({
                userId,
                resumeId,
              }).session(session);

            if (currentAnalysis) {
              return {
                created: false,
                analysis: formatAnalysis(
                  currentAnalysis
                ),
              };
            }

            // Write to the parent resume to coordinate
            // with concurrent resume deletion.
            const resumeUpdate =
              await Resume.updateOne(
                {
                  _id: resumeId,
                  userId,
                },
                {
                  $inc: {
                    analysisRevision: 1,
                  },
                },
                {
                  session,
                  timestamps: false,
                }
              );

            if (
              resumeUpdate.matchedCount !== 1
            ) {
              throw new AppError(
                "Resume was deleted before analysis completed",
                404
              );
            }

            const [analysis] =
              await Analysis.create(
                [
                  {
                    userId,
                    resumeId,

                    provider: result.provider,
                    model: result.model,

                    promptVersion:
                      AI_PROMPT_VERSION,

                    status: "completed",

                    feedback: result.feedback,
                    usage: result.usage,

                    consentAt,
                    dataMode: env.AI_DATA_MODE,

                    overallScore: scoreReport.overallScore,

                    scoreReport,
                  },
                ],
                {
                  session,
                }
              );

            return {
              created: true,
              analysis: formatAnalysis(analysis),
            };
          }
        );

      // Sprint 14 - Notify only after transaction commits
            if (saved.created) {
              await notifyUser({
                userId,
                resourceId: saved.analysis.id,
                type: "analysis_completed",
                version: String(
                  new Date(saved.analysis.updatedAt).getTime()
                ),
              });
            }

            return saved;
    } finally {
      this.activeUsers.delete(userId);
    }
  }

  async getAnalysisByResume(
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

    const resumeExists = await Resume.exists({
      _id: resumeId,
      userId,
    });

    if (!resumeExists) {
      throw new AppError(
        "Resume not found",
        404
      );
    }

    const analysis = await Analysis.findOne({
      userId,
      resumeId,
    });

    return analysis
      ? formatAnalysis(analysis)
      : null;
  }

  async getAnalysisById(
    userId: string,
    analysisId: string
  ) {
    if (
      !mongoose.isObjectIdOrHexString(analysisId)
    ) {
      throw new AppError(
        "Invalid analysis ID",
        400
      );
    }

    const analysis = await Analysis.findOne({
      _id: analysisId,
      userId,
    });

    if (!analysis) {
      throw new AppError(
        "Analysis not found",
        404
      );
    }

    return formatAnalysis(analysis);
  }
}

export default new AnalysisService(
  geminiProvider
);