import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import { MongoMemoryReplSet } from "mongodb-memory-server";

export const TEST_PASSWORD = "TestPassword@123";

export const TEST_USERS = {
  userA: "test-user-a@example.com",
  userB: "test-user-b@example.com",
  admin: "test-admin@example.com",
};

export async function createTestApp(
  clientOrigin = "http://localhost:5173",
) {
  const replicaSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: "wiredTiger",
    },
  });

  const mongoUri = replicaSet.getUri("resumatch_test");

  const stop = async () => {
    try {
      await mongoose.disconnect();
    } finally {
      await replicaSet.stop();
    }
  };

  try {
    // Configure isolated environment BEFORE importing app.

    process.env.NODE_ENV = "test";
    process.env.PORT = "5051";
    process.env.CLIENT_URL = clientOrigin;
    process.env.MONGODB_URI = mongoUri;

    process.env.JWT_SECRET =
      randomBytes(48).toString("hex");

    process.env.AI_DATA_MODE = "synthetic";
    process.env.GEMINI_API_KEY =
      "test-only-not-a-real-key";
    process.env.GEMINI_MODEL = "gemini-2.5-flash";
    process.env.GEMINI_FALLBACK_MODEL =
      "gemini-2.5-flash";

    process.env.SMTP_HOST = "127.0.0.1";
    process.env.SMTP_PORT = "1";
    process.env.SMTP_USER = "test-only";
    process.env.SMTP_PASS = "test-only";

    process.env.EMAIL_FROM = "test@example.com";
    process.env.SMTP_FROM = "test@example.com";

    const { env } = await import(
      "../../src/config/env.js"
    );

    // Fail closed if configuration is not isolated.

    if (
      env.NODE_ENV !== "test" ||
      env.MONGODB_URI !== mongoUri ||
      env.CLIENT_URL !== clientOrigin ||
      env.SMTP_HOST !== "127.0.0.1" ||
      env.GEMINI_API_KEY !==
        "test-only-not-a-real-key"
    ) {
      throw new Error(
        "Unsafe test environment configuration.",
      );
    }

    await mongoose.connect(mongoUri);

    const { default: app } = await import(
      "../../src/app.js"
    );

    const { default: User } = await import(
      "../../src/models/User.js"
    );

    const { default: Session } = await import(
      "../../src/models/Session.js"
    );

    const { default: Notification } = await import(
      "../../src/models/Notification.js"
    );

    const { default: AdminAuditLog } = await import(
      "../../src/models/AdminAuditLog.js"
    );

    await Promise.all([
      User.init(),
      Session.init(),
      Notification.init(),
      AdminAuditLog.init(),
    ]);

    const password = await bcrypt.hash(
      TEST_PASSWORD,
      4,
    );

    const userA = await User.create({
      name: "Test User A",
      email: TEST_USERS.userA,
      password,
      role: "user",
      isActive: true,
      isEmailVerified: true,
      emailNotificationsEnabled: false,
    });

    const userB = await User.create({
      name: "Test User B",
      email: TEST_USERS.userB,
      password,
      role: "user",
      isActive: true,
      isEmailVerified: true,
      emailNotificationsEnabled: false,
    });

    const admin = await User.create({
      name: "Test Admin",
      email: TEST_USERS.admin,
      password,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
      emailNotificationsEnabled: false,
    });

    return {
      app,
      User,
      Session,
      Notification,
      AdminAuditLog,

      ids: {
        userA: userA._id.toString(),
        userB: userB._id.toString(),
        admin: admin._id.toString(),
      },

      stop,
    };
  } catch (error) {
    await stop();
    throw error;
  }
}