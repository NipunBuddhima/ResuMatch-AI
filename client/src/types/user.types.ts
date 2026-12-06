import type { User } from "./auth.types";

export interface UserProfile extends User {
  jobTitle: string;
  location: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileData {
  name: string;
  jobTitle: string;
  location: string;
  bio: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}