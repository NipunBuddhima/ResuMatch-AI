import jwt from "jsonwebtoken";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import User from "../models/User.js";
import Session from "../models/Session.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(
  async (req, _res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const token = authorization.split(" ")[1];

    let decoded: jwt.JwtPayload;

    try {
      const payload = jwt.verify(token, env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "resumatch-api",
        audience: "resumatch-client",
      });

      if (
        typeof payload === "string" ||
        typeof payload.sub !== "string" ||
        typeof payload.sid !== "string"
      ) {
        throw new Error("Invalid token payload");
      }

      decoded = payload;
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }

    const session = await Session.findOne({
      _id: decoded.sid,
      userId: decoded.sub,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      throw new AppError("Session has expired", 401);
    }

    const user = await User.findById(decoded.sub);

    if (!user) {
      throw new AppError("User not found", 401);
    }

    if (user.isActive === false) {
  throw new AppError(
    "Your account has been suspended",
    403
  );
}

    req.user = {
      id: user.id,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    };

    next();
  }
);

export const authorize =
  (...roles: Array<"user" | "admin">) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }

    next();
  };

export const requireVerifiedEmail = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (!req.user?.isEmailVerified) {
    return next(
      new AppError("Please verify your email address", 403)
    );
  }

  next();
};