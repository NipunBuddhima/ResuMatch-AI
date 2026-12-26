import mongoose from "mongoose";
import { env } from "./env.js";

let connectionPromise: Promise<void> | null = null;

export const connectDB = async (): Promise<void> => {
  // Reuse existing connection
  if (mongoose.connection.readyState === 1) {
    return;
  }

  // Reuse an ongoing connection attempt
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(env.MONGODB_URI, {
      maxPoolSize: 5,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000,
    })
    .then(() => {
      console.log("MongoDB connected successfully");
    })
    .catch((error: unknown) => {
      console.error("MongoDB connection failed", {
        errorType:
          error instanceof Error
            ? error.name
            : "UnknownError",
      });

      throw error;
    })
    .finally(() => {
      connectionPromise = null;
    });

  return connectionPromise;
};