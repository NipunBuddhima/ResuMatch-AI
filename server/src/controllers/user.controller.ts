import type {
  Request,
  Response,
} from "express";

import userService from "../services/user.service.js";
import { env } from "../config/env.js";

import {
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/user.validator.js";

export const getProfile = async (
  req: Request,
  res: Response
) => {
  const profile = await userService.getProfile(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    data: profile,
  });
};

export const updateProfile = async (
  req: Request,
  res: Response
) => {
  const data = updateProfileSchema.parse(req.body);

  const profile = await userService.updateProfile(
    req.user!.id,
    data
  );

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: profile,
  });
};

export const changePassword = async (
  req: Request,
  res: Response
) => {
  const data = changePasswordSchema.parse(req.body);

  await userService.changePassword(
    req.user!.id,
    data.currentPassword,
    data.newPassword
  );

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
  });

  res.status(200).json({
    success: true,
    message:
      "Password changed successfully. Please log in again.",
  });
};