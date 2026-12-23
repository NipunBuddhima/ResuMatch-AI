import mongoose from "mongoose";

import { env } from "../config/env.js";

import User from "../models/User.js";
import Session from "../models/Session.js";

const promoteAdmin = async () => {
  const email = process.argv[2]
    ?.trim()
    .toLowerCase();

  if (!email) {
    throw new Error(
      "Usage: node dist/scripts/promote-admin.js <email>"
    );
  }

  await mongoose.connect(
    env.MONGODB_URI
  );

  await mongoose.connection.transaction(
    async (session) => {
      const user = await User.findOne({
        email,

        isEmailVerified: true,

        isActive: {
          $ne: false,
        },
      }).session(session);

      if (!user) {
        throw new Error(
          "Active, verified user not found"
        );
      }

      await User.updateOne(
        {
          _id: user._id,
        },
        {
          $set: {
            role: "admin",
          },
        },
        {
          session,
        }
      );

      await Session.deleteMany(
        {
          userId: user._id,
        },
        {
          session,
        }
      );
    }
  );

  console.log(
    "Admin account configured successfully"
  );
};

promoteAdmin()
  .catch((error: unknown) => {
    console.error(
      error instanceof Error
        ? error.message
        : "Admin configuration failed"
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });