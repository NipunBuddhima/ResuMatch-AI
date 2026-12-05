import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../config/env.js";

export const generateAccessToken = (
  userId: string,
  sessionId: string
): string => {
  return jwt.sign(
    {
      sub: userId,
      sid: sessionId,
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "15m",
      issuer: "resumatch-api",
      audience: "resumatch-client",
    }
  );
};

export const generateRandomToken = (): string => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashToken = (token: string): string => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};