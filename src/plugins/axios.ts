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

// Export api instance and base URL
export { api };
export const apiUrl = env.apiUrl;
