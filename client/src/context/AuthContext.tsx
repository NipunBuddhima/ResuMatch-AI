import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  useQueryClient,
} from "@tanstack/react-query";

import {
  getSession,
  setSession,
  subscribeSession,
  refreshSession,
} from "../api/axios";

import authService from "../services/auth.service";

import type {
  User,
  LoginData,
  AuthData,
} from "../types/auth.types";

import { AuthContext } from "./auth-context";

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const queryClient = useQueryClient();

  const [auth, setAuth] =
    useState<AuthData | null>(getSession());

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeSession(
      (nextSession) => {
        if (!nextSession) {
          queryClient.clear();
        }

        setAuth(nextSession);
      }
    );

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
  }, [queryClient]);

  const login = async (data: LoginData) => {
    const result = await authService.login(data);

    queryClient.clear();
    setSession(result);
  };

  const logout = async () => {
    await authService.logout();

    setSession(null);
  };

  const updateUser = (user: User) => {
    const currentSession = getSession();

    if (currentSession) {
      setSession({
        ...currentSession,
        user: {
          ...currentSession.user,
          ...user,
        },
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        isAuthenticated: Boolean(auth),
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};