/**
 * Authentication Interceptor
 * Handles token refresh and authentication errors
 */

import type { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import { useUserStore } from '@/stores/useUserStore';
import { STORAGE_KEY, toBackendLocale } from '@/locales';

// Token refresh logic
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token);
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

/**
 * Setup authentication interceptors.
 *
 * `handleAuthErrors: false` installs only the request interceptor (bearer token +
 * Locale header). Use it for optional, best-effort calls: the response interceptor
 * reacts to a 401 by refreshing, and refreshTokenAction() logs the user out on any
 * failure — which must not happen because a side feature is unavailable.
 */
export const setupAuthInterceptor = (
  apiInstance: AxiosInstance,
  { handleAuthErrors = true }: { handleAuthErrors?: boolean } = {}
) => {
  // Request interceptor - Add token to headers
  apiInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const userStore = useUserStore();
      if (userStore.token) {
        config.headers['Authorization'] = `Bearer ${userStore.token}`;
      }

      // Send the user's chosen language to the backend on every request.
      // Don't override callers that set `Locale` explicitly.
      if (config.headers['Locale'] == null) {
        let stored: string | null = null;
        try {
          stored = localStorage.getItem(STORAGE_KEY);
        } catch {
          stored = null;
        }
        config.headers['Locale'] = toBackendLocale(stored);
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  if (!handleAuthErrors) return;

  // Response interceptor - Handle token refresh
  apiInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };
      const userStore = useUserStore();

      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          try {
            const newToken = await new Promise<string>((resolve, reject) => {
              failedQueue.push({ resolve, reject });
            });
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return apiInstance(originalRequest);
          } catch (err) {
            return Promise.reject(err);
          }
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const success = await userStore.refreshTokenAction();
          if (success) {
            originalRequest.headers['Authorization'] = `Bearer ${userStore.token}`;
            processQueue(null, userStore.token);
            return apiInstance(originalRequest);
          } else {
            processQueue(new Error('Refresh token failed'));
            return Promise.reject(error);
          }
        } catch (refreshError) {
          processQueue(refreshError);
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
};
