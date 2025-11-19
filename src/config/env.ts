/**
 * Environment Configuration
 * Centralized access to environment variables
 */

interface EnvConfig {
  apiUrl: string;
  baseUrl: string;
  isDevelopment: boolean;
  isProduction: boolean;
  mode: string;
}

// Validate required environment variables
const requiredEnvVars = ['VITE_BASE_API_URL', 'VITE_BASE_URL'] as const;

requiredEnvVars.forEach((envVar) => {
  if (!import.meta.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});

export const env: EnvConfig = {
  apiUrl: import.meta.env.VITE_BASE_API_URL as string,
  baseUrl: import.meta.env.VITE_BASE_URL as string,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE
} as const;

// Freeze to prevent modifications
Object.freeze(env);
