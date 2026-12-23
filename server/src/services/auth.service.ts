import bcrypt from "bcrypt";

import User, { type IUser } from "../models/User.js";
import Session from "../models/Session.js";

import { AppError } from "../utils/AppError.js";

import {
  generateAccessToken,
  generateRandomToken,
  hashToken,
} from "../utils/token.js";

import {
  sendVerificationEmail,
  sendResetPasswordEmail,
} from "./email.service.js";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const publicUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
});

const dummyHash = bcrypt.hash(
  generateRandomToken(),
  12
);

class AuthService {
  // Register user
  async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    const existingUser = await User.findOne({
      email: data.email,
    });

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists",
        409
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      12
    );

    const verificationToken = generateRandomToken();

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: "user",
      isEmailVerified: false,

      verificationTokenHash:
        hashToken(verificationToken),

      verificationExpires: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    });

    let emailSent = true;

    try {
      await sendVerificationEmail(
        user.email,
        verificationToken
      );
    } catch {
      emailSent = false;
      console.error("Verification email delivery failed");
    }

    return {
      user: publicUser(user),
      emailSent,
    };
  }

  // Login user
  async login(email: string, password: string) {
    const user = await User.findOne({
      email,
    }).select("+password");

    const isMatch = await bcrypt.compare(
      password,
      user?.password ?? (await dummyHash)
    );

  

    if (!user || !isMatch) {
      throw new AppError(
        "Invalid email or password",
        401
      );
    }

     // Sprint 13 - Account suspension validation
    if (user.isActive === false) {
    throw new AppError(
      "Your account has been suspended",
      403
    );
  }

    if (!user.isEmailVerified) {
      throw new AppError(
        "Please verify your email before logging in",
        403
      );
    }

    const refreshToken = generateRandomToken();

    const session = await Session.create({
      userId: user._id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(
        Date.now() + SESSION_DURATION
      ),
    });

    const accessToken = generateAccessToken(
      user.id,
      session.id
    );

    return {
      user: publicUser(user),
      accessToken,
      refreshToken,
    };
  }

  // Refresh tokens
  async refresh(oldToken: string) {
    if (!oldToken) {
      throw new AppError(
        "Refresh token is missing",
        401
      );
    }

    const newToken = generateRandomToken();

    const session = await Session.findOneAndUpdate(
      {
        tokenHash: hashToken(oldToken),
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          tokenHash: hashToken(newToken),
        },
      },
      {
        new: true,
      }
    );

    if (!session) {
      throw new AppError(
        "Invalid or expired session",
        401
      );
    }

    const user = await User.findById(
      session.userId
    );

    if (!user || !user.isEmailVerified) {
      await Session.deleteOne({ _id: session._id });

      throw new AppError(
        "Account is unavailable",
        401
      );
    }

     if (user.isActive === false) {
    await Session.deleteOne({
      _id: session._id,
    });

    throw new AppError(
      "Your account has been suspended",
      403
    );
  }

    return {
      user: publicUser(user),

      accessToken: generateAccessToken(
        user.id,
        session.id
      ),

      refreshToken: newToken,
    };
  }

  // Logout user
  async logout(refreshToken?: string) {
    if (refreshToken) {
      await Session.deleteOne({
        tokenHash: hashToken(refreshToken),
      });
    }
  }

  // Get current user
  async getCurrentUser(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return publicUser(user);
  }

  // Verify email
  async verifyEmail(token: string) {
    const user = await User.findOneAndUpdate(
      {
        verificationTokenHash: hashToken(token),

        verificationExpires: {
          $gt: new Date(),
        },
      },
      {
        $set: {
          isEmailVerified: true,
        },

        $unset: {
          verificationTokenHash: 1,
          verificationExpires: 1,
        },
      }
    );

    if (!user) {
      throw new AppError(
        "Invalid or expired verification link",
        400
      );
    }
  }

  // Resend verification email
  async resendVerification(email: string) {
    const token = generateRandomToken();

    const user = await User.findOneAndUpdate(
      {
        email,
        isEmailVerified: false,
      },
      {
        $set: {
          verificationTokenHash: hashToken(token),

          verificationExpires: new Date(
            Date.now() + 24 * 60 * 60 * 1000
          ),
        },
      }
    );

    if (user) {
      try {
        await sendVerificationEmail(email, token);
      } catch {
        console.error(
          "Verification email delivery failed"
        );
      }
    }
  }

  // Forgot password
  async forgotPassword(email: string) {
    const token = generateRandomToken();

    const user = await User.findOneAndUpdate(
      {
        email,
        isEmailVerified: true,
      },
      {
        $set: {
          resetTokenHash: hashToken(token),

          resetTokenExpires: new Date(
            Date.now() + 30 * 60 * 1000
          ),
        },
      }
    );

    if (user) {
      try {
        await sendResetPasswordEmail(
          email,
          token
        );
      } catch {
        console.error(
          "Password reset email delivery failed"
        );
      }
    }
  }

  // Reset password
  async resetPassword(
    token: string,
    password: string
  ) {
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const user = await User.findOneAndUpdate(
      {
        resetTokenHash: hashToken(token),

        resetTokenExpires: {
          $gt: new Date(),
        },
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

    if (!user) {
      throw new AppError(
        "Invalid or expired password reset link",
        400
      );
    }

    await Session.deleteMany({
      userId: user._id,
    });
  }
}

export default new AuthService();