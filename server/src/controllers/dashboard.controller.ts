import type {
  Request,
  Response,
} from "express";

import dashboardService from "../services/dashboard.service.js";

export const getStats = async (
  req: Request,
  res: Response
) => {
  const stats = await dashboardService.getStats(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    data: stats,
  });
};

export const getRecentActivity = async (
  req: Request,
  res: Response
) => {
  const activity =
    await dashboardService.getRecentActivity(
      req.user!.id
    );

  res.status(200).json({
    success: true,
    data: activity,
  });
};