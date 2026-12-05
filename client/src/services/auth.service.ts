import api, { authApi } from "../api/axios";

import type {
  LoginData,
  RegisterData,
  AuthData,
  ApiResponse,
  User,
} from "../types/auth.types";

const authService = {
  async register(data: RegisterData) {
    const response = await authApi.post<
      ApiResponse<User>
    >("/auth/register", data);

    return response.data;
  },

  async login(data: LoginData) {
    const response = await authApi.post<
      ApiResponse<AuthData>
    >("/auth/login", data);

    return response.data.data;
  },

  async logout() {
    await authApi.post("/auth/logout");
  },

  async getMe() {
    const response = await api.get<
      ApiResponse<User>
    >("/auth/me");

    return response.data.data;
  },

  async verifyEmail(token: string) {
    const response = await authApi.post(
      "/auth/verify-email",
      { token }
    );

    return response.data;
  },

  async resendVerification(email: string) {
    const response = await authApi.post(
      "/auth/resend-verification",
      { email }
    );

    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await authApi.post(
      "/auth/forgot-password",
      { email }
    );

    return response.data;
  },

  async resetPassword(
    token: string,
    password: string
  ) {
    const response = await authApi.post(
      "/auth/reset-password",
      { token, password }
    );

    return response.data;
  },
};

export default authService;