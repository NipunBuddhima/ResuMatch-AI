import type {
  Request,
  Response,
  CookieOptions,
} from "express";

import authService from "../services/auth.service.js";
import { env } from "../config/env.js";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  tokenSchema,
} from "../validators/auth.validator.js";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/auth",
};

const setRefreshCookie = (
  res: Response,
  token: string
) => {
  res.cookie("refreshToken", token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (
  req: Request,
  res: Response
) => {
  const data = registerSchema.parse(req.body);

  const result = await authService.register(data);

  res.status(201).json({
    success: true,

    message: result.emailSent
      ? "Account created. Please verify your email."
      : "Account created. Please request a new verification email.",

    data: result.user,
  });
};

export const login = async (
  req: Request,
  res: Response
) => {
  const { email, password } =
    loginSchema.parse(req.body);

  const result = await authService.login(
    email,
    password
  );

  setRefreshCookie(res, result.refreshToken);

  res.status(200).json({
    success: true,
    message: "Login successful",

    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
};

export const refresh = async (
  req: Request,
  res: Response
) => {
  const result = await authService.refresh(
    req.cookies.refreshToken
  );

  setRefreshCookie(res, result.refreshToken);

  res.status(200).json({
    success: true,

    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
};

export const logout = async (
  req: Request,
  res: Response
) => {
  await authService.logout(
    req.cookies.refreshToken
  );

  res.clearCookie("refreshToken", cookieOptions);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getMe = async (
  req: Request,
  res: Response
) => {
  const user = await authService.getCurrentUser(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    data: user,
  });
};

export const verifyEmail = async (
  req: Request,
  res: Response
) => {
  const { token } = tokenSchema.parse(req.body);

  await authService.verifyEmail(token);

  res.status(200).json({
    success: true,
    message: "Email verified successfully",
  });
};

export const resendVerification = async (
  req: Request,
  res: Response
) => {
  const { email } =
    forgotPasswordSchema.parse(req.body);

  await authService.resendVerification(email);

  res.status(200).json({
    success: true,
    message:
      "If your account needs verification, an email will be sent.",
  });
};

export const forgotPassword = async (
  req: Request,
  res: Response
) => {
  const { email } =
    forgotPasswordSchema.parse(req.body);

  await authService.forgotPassword(email);

  res.status(200).json({
    success: true,
    message:
      "If an eligible account exists, a reset link will be sent.",
  });
};

export const resetPassword = async (
  req: Request,
  res: Response
) => {
  const { token, password } =
    resetPasswordSchema.parse(req.body);

  await authService.resetPassword(
    token,
    password
  );

  res.clearCookie("refreshToken", cookieOptions);

  res.status(200).json({
    success: true,
    message: "Password reset successfully",
  });
};