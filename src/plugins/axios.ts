/**
 * Axios HTTP Client Configuration
 */

import axios from 'axios';
import { env } from '@/config';
import { setupAuthInterceptor } from '@/api/interceptors/auth.interceptor';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: env.apiUrl,
  timeout: 1800000, // 30 minutes for large exports
  headers: {
    'Content-Type': 'application/json',
  },
});

// Setup authentication interceptor
setupAuthInterceptor(api);

/**
 * A second client for OPTIONAL, best-effort calls whose failure must never affect
 * the rest of the page.
 *
 * It deliberately has NO response interceptor. The shared `api` instance reacts to a
 * 401 by running refreshTokenAction(), which calls logout() on every failure path and
 * wipes the session. That is correct for calls the page depends on, but wrong for
 * side calls: a feature that is disabled, role-gated or simply unavailable would log
 * the user out of a screen that was working fine.
 *
 * Callers are expected to swallow their own errors.
 */
const optionalApi = axios.create({
  baseURL: env.apiUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Same request headers as `api`, but no response interceptor.
setupAuthInterceptor(optionalApi, { handleAuthErrors: false });

// Export api instance and base URL
export { api, optionalApi };
export const apiUrl = env.apiUrl;
