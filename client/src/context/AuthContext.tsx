import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getSession,
  setSession,
  subscribeSession,
  refreshSession,
} from "../api/axios";

import authService from "../services/auth.service";

import type {
  LoginData,
  AuthData,
} from "../types/auth.types";

import { AuthContext } from "./auth-context";

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [auth, setAuth] =
    useState<AuthData | null>(getSession());

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let active = true;

    const unsubscribe =
      subscribeSession(setAuth);

    refreshSession()
      .catch(() => {
        // No valid existing session
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const login = async (data: LoginData) => {
    const result =
      await authService.login(data);

    setSession(result);
  };

  const logout = async () => {
    await authService.logout();

    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        isAuthenticated: Boolean(auth),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};