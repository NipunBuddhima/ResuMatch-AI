import api from "../api/axios";

import type {
  ApiResponse,
} from "../types/auth.types";

import type {
  UserProfile,
  UpdateProfileData,
  ChangePasswordData,
} from "../types/user.types";

const userService = {
  async getProfile() {
    const response = await api.get<
      ApiResponse<UserProfile>
    >("/users/profile");

    return response.data.data;
  },

  async updateProfile(data: UpdateProfileData) {
    const response = await api.patch<
      ApiResponse<UserProfile>
    >("/users/profile", data);

    return response.data.data;
  },

  async changePassword(data: ChangePasswordData) {
    const response = await api.patch<{
      success: boolean;
      message: string;
    }>("/users/change-password", data);

    return response.data;
  },
};

export default userService;