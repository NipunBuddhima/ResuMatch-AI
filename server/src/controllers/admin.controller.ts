import { z } from "zod";

import { asyncHandler } from
  "../utils/asyncHandler.js";

import { AppError } from
  "../utils/AppError.js";

import {
  adminUsersQuerySchema,
  paginationSchema,
  updateUserStatusSchema,
} from "../validators/admin.validator.js";

import * as adminService from
  "../services/admin.service.js";

const validate = <T>(
  schema: z.ZodType<T>,
  value: unknown
): T => {
  const result = schema.safeParse(value);

  if (!result.success) {
    throw new AppError(
      result.error.issues[0]?.message ??
        "Invalid request",
      400
    );
  }

  return result.data;
};

export const getDashboard = asyncHandler(
  async (_req, res) => {
    const data =
      await adminService.getAdminDashboard();

    res.status(200).json({
      success: true,
      data,
    });
  }
);

export const getUsers = asyncHandler(
  async (req, res) => {
    const query = validate(
      adminUsersQuerySchema,
      req.query
    );

    const data =
      await adminService.getAdminUsers(query);

    res.status(200).json({
      success: true,
      data,
    });
  }
);

export const updateUserStatus = asyncHandler(
  async (req, res) => {
    if (!req.user) {
      throw new AppError(
        "Unauthorized",
        401
      );
    }

    const userId = req.params.id;

    if (typeof userId !== "string") {
      throw new AppError(
        "Invalid user ID",
        400
      );
    }

    const body = validate(
      updateUserStatusSchema,
      req.body
    );

    const data =
      await adminService.updateAdminUserStatus(
        req.user.id,
        userId,
        body.isActive
      );

    res.status(200).json({
      success: true,

      message: data.changed
        ? "User status updated successfully"
        : "User status is unchanged",

      data,
    });
  }
);

export const getAnalyses = asyncHandler(
  async (req, res) => {
    const query = validate(
      paginationSchema,
      req.query
    );

    const data =
      await adminService.getAdminAnalyses(query);

    res.status(200).json({
      success: true,
      data,
    });
  }
);

export const getAuditLogs = asyncHandler(
  async (req, res) => {
    const query = validate(
      paginationSchema,
      req.query
    );

    const data =
      await adminService.getAdminAuditLogs(query);

    res.status(200).json({
      success: true,
      data,
    });
  }
);