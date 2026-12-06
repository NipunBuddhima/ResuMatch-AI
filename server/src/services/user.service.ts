import bcrypt from "bcrypt";

import User, { type IUser } from "../models/User.js";
import Session from "../models/Session.js";

import { AppError } from "../utils/AppError.js";

import type {
  UpdateProfileData,
} from "../validators/user.validator.js";

const formatProfile = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,

  jobTitle: user.jobTitle ?? "",
  location: user.location ?? "",
  bio: user.bio ?? "",

  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

class UserService {
  async getProfile(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return formatProfile(user);
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileData
  ) {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          name: data.name,
          jobTitle: data.jobTitle,
          location: data.location,
          bio: data.bio,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return formatProfile(user);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await User.findById(userId)
      .select("+password");

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        400
      );
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      12
    );

    const result = await User.updateOne(
      {
        _id: userId,
        password: user.password,
      },
      {
        $set: {
          password: hashedPassword,
        },
        $unset: {
          resetTokenHash: 1,
          resetTokenExpires: 1,
        },
      }
    );

    if (result.modifiedCount !== 1) {
      throw new AppError(
        "Password has already changed. Please try again.",
        409
      );
    }

    await Session.deleteMany({
      userId: user._id,
    });
  }
}

export default new UserService();