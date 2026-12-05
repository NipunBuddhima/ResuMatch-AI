import axios from "axios";

import type {
  AuthData,
  ApiResponse,
} from "../types/auth.types";

const config = {
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
};

// Public authentication requests
export const authApi = axios.create(config);

// Protected API requests
const api = axios.create(config);

let session: AuthData | null = null;

const listeners = new Set<
  (value: AuthData | null) => void
>();

export const setSession = (
  value: AuthData | null
) => {
  session = value;

  listeners.forEach((listener) =>
    listener(value)
  );
};

export const getSession = () => session;

export const subscribeSession = (
  listener: (value: AuthData | null) => void
) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

let refreshPromise: Promise<AuthData> | null = null;

// Prevent duplicate simultaneous refresh requests
export const refreshSession =
  (): Promise<AuthData> => {
    if (!refreshPromise) {
      refreshPromise = authApi
        .post<ApiResponse<AuthData>>(
          "/auth/refresh"
        )
        .then((response) => {
          setSession(response.data.data);

          return response.data.data;
        })
        .catch((error) => {
          setSession(null);
          throw error;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }

    return refreshPromise;
  };

// Attach access token
api.interceptors.request.use((config) => {
  if (session?.accessToken) {
    config.headers.Authorization =
      `Bearer ${session.accessToken}`;
  }

  return config;
});

// Refresh expired access token
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      session
    ) {
      originalRequest._retry = true;

      const currentToken =
        `Bearer ${session.accessToken}`;

      if (
        originalRequest.headers.Authorization !==
        currentToken
      ) {
        originalRequest.headers.Authorization =
          currentToken;

        return api(originalRequest);
      }

      const refreshed = await refreshSession();

      originalRequest.headers.Authorization =
        `Bearer ${refreshed.accessToken}`;

      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

export default api;