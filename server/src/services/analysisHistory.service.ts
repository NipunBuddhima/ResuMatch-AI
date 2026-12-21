import mongoose from "mongoose";

import type {
  PipelineStage,
  QueryFilter,
} from "mongoose";

import Analysis from "../models/Analysis.js";

import type {
  IAnalysis,
} from "../models/Analysis.js";

import Resume from "../models/Resume.js";

import { AppError } from "../utils/AppError.js";

import {
  escapeRegex,
  buildDateRange,
  getRubricVersion,
} from "../utils/analysisHistory.utils.js";

import type {
  HistoryQueryInput,
} from "../validators/analysisHistory.validator.js";

import type {
  AnalysisHistoryResponse,
  AnalysisReport,
} from "../types/analysisHistory.types.js";

interface HistoryRow {
  _id: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  resumeName: string;
  overallScore: number | null;
  createdAt: Date;
}

interface HistoryAggregateResult {
  reports: HistoryRow[];

  metadata: {
    total: number;
  }[];
}

class AnalysisHistoryService {

  async getHistory(
    userId: string,
    query: HistoryQueryInput
  ): Promise<AnalysisHistoryResponse> {

    const ownerId =
      new mongoose.Types.ObjectId(userId);

    const skip =
      (query.page - 1) * query.limit;

    const sortDirection: 1 | -1 =
      query.sort === "oldest" ? 1 : -1;

    const filter: QueryFilter<IAnalysis> = {
      userId: ownerId,
      status: "completed",
    };

    if (query.dateFrom || query.dateTo) {
      filter.createdAt = buildDateRange(
        query.dateFrom,
        query.dateTo
      );
    }

    const pipeline: PipelineStage[] = [
      {
        $match: filter,
      },

      {
        $project: {
          _id: 1,
          userId: 1,
          resumeId: 1,
          overallScore: 1,
          createdAt: 1,
        },
      },

      {
        $lookup: {
          from: Resume.collection.name,

          let: {
            resumeId: "$resumeId",
            ownerId: "$userId",
          },

          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: [
                        "$_id",
                        "$$resumeId",
                      ],
                    },
                    {
                      $eq: [
                        "$userId",
                        "$$ownerId",
                      ],
                    },
                  ],
                },
              },
            },

            {
              $project: {
                _id: 0,
                originalName: 1,
              },
            },
          ],

          as: "resume",
        },
      },

      {
        $unwind: {
          path: "$resume",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $addFields: {
          resumeName: {
            $ifNull: [
              "$resume.originalName",
              "Resume unavailable",
            ],
          },
        },
      },
    ];

    if (query.search) {
      pipeline.push({
        $match: {
          resumeName: {
            $regex: escapeRegex(query.search),
            $options: "i",
          },
        },
      });
    }

    pipeline.push({
      $facet: {
        reports: [
          {
            $sort: {
              createdAt: sortDirection,
              _id: sortDirection,
            },
          },

          { $skip: skip },

          { $limit: query.limit },

          {
            $project: {
              _id: 1,
              resumeId: 1,
              resumeName: 1,
              overallScore: 1,
              createdAt: 1,
            },
          },
        ],

        metadata: [
          {
            $count: "total",
          },
        ],
      },
    });

    const result =
      await Analysis.aggregate<
        HistoryAggregateResult
      >(pipeline);

    const reports =
      result[0]?.reports ?? [];

    const total =
      result[0]?.metadata[0]?.total ?? 0;

    const totalPages =
      Math.ceil(total / query.limit);

    return {
      reports: reports.map((report) => ({
        id: report._id.toString(),

        resumeId:
          report.resumeId.toString(),

        resumeName: report.resumeName,

        overallScore:
          report.overallScore ?? null,

        createdAt:
          report.createdAt.toISOString(),
      })),

      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,

        hasNextPage:
          query.page < totalPages,

        hasPreviousPage:
          query.page > 1,
      },
    };
  }

  async getReportById(
    userId: string,
    analysisId: string
  ): Promise<AnalysisReport> {

    if (
      !mongoose.isObjectIdOrHexString(
        analysisId
      )
    ) {
      throw new AppError(
        "Invalid analysis ID",
        400
      );
    }

    const analysis = await Analysis.findOne({
      _id: analysisId,
      userId,
      status: "completed",
    }).lean();

    if (!analysis) {
      throw new AppError(
        "Analysis report not found",
        404
      );
    }

    const resume = await Resume.findOne({
      _id: analysis.resumeId,
      userId,
    })
      .select("originalName")
      .lean();

    return {
      id: analysis._id.toString(),

      resumeId:
        analysis.resumeId.toString(),

      resumeName:
        resume?.originalName ??
        "Resume unavailable",

      overallScore:
        analysis.overallScore ?? null,

      provider: analysis.provider,

      model: analysis.model,

      promptVersion:
        analysis.promptVersion,

      rubricVersion:
        getRubricVersion(
          analysis.scoreReport
        ),

      feedback:
        analysis.feedback,

      scoreReport:
        analysis.scoreReport ?? null,

      createdAt:
        analysis.createdAt.toISOString(),

      updatedAt:
        analysis.updatedAt.toISOString(),
    };
  }

  async deleteReport(
    userId: string,
    analysisId: string
  ): Promise<void> {

    if (
      !mongoose.isObjectIdOrHexString(
        analysisId
      )
    ) {
      throw new AppError(
        "Invalid analysis ID",
        400
      );
    }

    const result =
      await Analysis.deleteOne({
        _id: analysisId,
        userId,
      });

    if (result.deletedCount !== 1) {
      throw new AppError(
        "Analysis report not found",
        404
      );
    }
  }
}

export default new AnalysisHistoryService();