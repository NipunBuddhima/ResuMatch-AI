import { createContext } from "react";

import type {
  User,
  LoginData,
} from "../types/auth.types";

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;

  updateUser: (user: User) => void;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );