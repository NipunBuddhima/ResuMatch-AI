export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isEmailVerified: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthData {
  user: User;
  accessToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}