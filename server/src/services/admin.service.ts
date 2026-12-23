import mongoose, {
  Types,
  type QueryFilter,
} from "mongoose";

import User, {
  type IUser,
} from "../models/User.js";

import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";
import JobMatch from "../models/jobMatch.model.js";
import Session from "../models/Session.js";
import AdminAuditLog from "../models/AdminAuditLog.js";

import { AppError } from "../utils/AppError.js";

import type {
  AdminUsersQuery,
  PaginationQuery,
} from "../validators/admin.validator.js";

interface AdminUserRecord {
  _id: Types.ObjectId;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive?: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
}

interface AnalysisRecord {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  resumeId: Types.ObjectId;
  provider: string;
  model: string;
  overallScore: number | null;
  dataMode: string;
  usage?: {
    totalTokens: number | null;
  };
  createdAt: Date;
}

const createPagination = (
  page: number,
  limit: number,
  total: number
) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAdminDashboard = async () => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalResumes,
    totalAnalyses,
    totalJobMatches,
    scoreStats,
    usageStats,
  ] = await Promise.all([
    User.countDocuments(),

    User.countDocuments({
      isActive: { $ne: false },
    }),

    User.countDocuments({
      isActive: false,
    }),

    Resume.countDocuments(),

    Analysis.countDocuments({
      status: "completed",
    }),

    JobMatch.countDocuments(),

    Analysis.aggregate([
      {
        $match: {
          status: "completed",
          overallScore: {
            $type: "number",
            $gte: 0,
            $lte: 100,
          },
        },
      },
      {
        $group: {
          _id: null,
          averageScore: {
            $avg: "$overallScore",
          },
        },
      },
    ]),

    Analysis.aggregate([
      {
        $match: {
          status: "completed",
        },
      },
      {
        $group: {
          _id: {
            provider: "$provider",
            model: "$model",
          },

          count: {
            $sum: 1,
          },

          totalTokens: {
            $sum: {
              $ifNull: [
                "$usage.totalTokens",
                0,
              ],
            },
          },

          reportsWithUsage: {
            $sum: {
              $cond: [
                {
                  $isNumber:
                    "$usage.totalTokens",
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]),
  ]);

  return {
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalResumes,
    totalAnalyses,
    totalJobMatches,

    averageScore:
      scoreStats.length > 0
        ? Math.round(
            scoreStats[0].averageScore
          )
        : null,

    aiUsage: usageStats.map((item) => ({
      provider:
        item._id.provider ?? "Unknown",

      model:
        item._id.model ?? "Unknown",

      count: item.count,

      totalTokens:
        item.reportsWithUsage > 0
          ? item.totalTokens
          : null,

      reportsWithUsage:
        item.reportsWithUsage,
    })),
  };
};

export const getAdminUsers = async (
  query: AdminUsersQuery
) => {
  const {
    page,
    limit,
    search,
    status,
  } = query;

  const filter: QueryFilter<IUser> = {};

  if (search) {
    const expression = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { name: expression },
      { email: expression },
    ];
  }

  if (status === "active") {
    filter.isActive = {
      $ne: false,
    };
  }

  if (status === "suspended") {
    filter.isActive = false;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "_id name email role isActive isEmailVerified createdAt"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<AdminUserRecord[]>(),

    User.countDocuments(filter),
  ]);

  return {
    items: users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified:
        user.isEmailVerified,
      isActive:
        user.isActive !== false,
      createdAt: user.createdAt,
    })),

    pagination: createPagination(
      page,
      limit,
      total
    ),
  };
};

export const updateAdminUserStatus = async (
  actorId: string,
  targetUserId: string,
  isActive: boolean
) => {
  if (
    !mongoose.isObjectIdOrHexString(
      targetUserId
    )
  ) {
    throw new AppError(
      "Invalid user ID",
      400
    );
  }

  const targetId =
    new Types.ObjectId(targetUserId);

  if (
    targetId.toString() === actorId
  ) {
    throw new AppError(
      "You cannot change your own account status",
      403
    );
  }

  return mongoose.connection.transaction(
    async (session) => {
      const target =
        await User.findById(targetId)
          .session(session);

      if (!target) {
        throw new AppError(
          "User not found",
          404
        );
      }

      if (target.role === "admin") {
        throw new AppError(
          "Admin accounts cannot be suspended",
          403
        );
      }

      const previousIsActive =
        target.isActive !== false;

      if (
        previousIsActive === isActive
      ) {
        return {
          id: targetId.toString(),
          isActive,
          changed: false,
        };
      }

      const result =
        await User.updateOne(
          {
            _id: targetId,
            role: "user",
          },
          {
            $set: {
              isActive,
            },
          },
          {
            session,
          }
        );

      if (
        result.matchedCount !== 1
      ) {
        throw new AppError(
          "Unable to update user status",
          409
        );
      }

      await Session.deleteMany(
        {
          userId: targetId,
        },
        {
          session,
        }
      );

      await AdminAuditLog.create(
        [
          {
            actorId:
              new Types.ObjectId(actorId),

            targetUserId: targetId,

            action: isActive
              ? "USER_REACTIVATED"
              : "USER_SUSPENDED",

            previousIsActive,
            nextIsActive: isActive,
          },
        ],
        {
          session,
        }
      );

      return {
        id: targetId.toString(),
        isActive,
        changed: true,
      };
    }
  );
};

export const getAdminAnalyses = async (
  query: PaginationQuery
) => {
  const { page, limit } = query;

  const [
    analyses,
    total,
  ] = await Promise.all([
    Analysis.find({
      status: "completed",
    })
      .select(
        "_id userId resumeId provider model overallScore usage.totalTokens dataMode createdAt"
      )
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<AnalysisRecord[]>(),

    Analysis.countDocuments({
      status: "completed",
    }),
  ]);

  return {
    items: analyses.map((analysis) => ({
      id: analysis._id.toString(),

      userId:
        analysis.userId.toString(),

      resumeId:
        analysis.resumeId.toString(),

      provider: analysis.provider,
      model: analysis.model,

      overallScore:
        analysis.overallScore ?? null,

      totalTokens:
        analysis.usage?.totalTokens ?? null,

      dataMode: analysis.dataMode,
      createdAt: analysis.createdAt,
    })),

    pagination: createPagination(
      page,
      limit,
      total
    ),
  };
};

export const getAdminAuditLogs = async (
  query: PaginationQuery
) => {
  const { page, limit } = query;

  const [
    logs,
    total,
  ] = await Promise.all([
    AdminAuditLog.find()
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    AdminAuditLog.countDocuments(),
  ]);

  return {
    items: logs.map((log) => ({
      id: log._id.toString(),

      actorId:
        log.actorId.toString(),

      targetUserId:
        log.targetUserId.toString(),

      action: log.action,

      previousIsActive:
        log.previousIsActive,

      nextIsActive:
        log.nextIsActive,

      createdAt: log.createdAt,
    })),

    pagination: createPagination(
      page,
      limit,
      total
    ),
  };
};