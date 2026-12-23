import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  isEmailVerified: boolean;
  jobTitle?: string;
  location?: string;
  bio?: string;
  isActive: boolean;
  emailNotificationsEnabled: boolean;

  verificationTokenHash?: string;
  verificationExpires?: Date;

  resetTokenHash?: string;
  resetTokenExpires?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    jobTitle: {
    type: String,
    trim: true,
    maxlength: 100,
    default: "",
  },

  location: {
    type: String,
    trim: true,
    maxlength: 100,
    default: "",
  },

  bio: {
    type: String,
    trim: true,
    maxlength: 500,
    default: "",
  },

  isActive: {
  type: Boolean,
  default: true,
},

emailNotificationsEnabled: {
  type: Boolean,
  default: false,
},

    verificationTokenHash: {
      type: String,
      select: false,
    },

    verificationExpires: {
      type: Date,
      select: false,
    },

    resetTokenHash: {
      type: String,
      select: false,
    },

    resetTokenExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;