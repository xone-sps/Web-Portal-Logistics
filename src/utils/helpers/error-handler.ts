/**
 * Error Handling Utilities
 */

import { message } from 'ant-design-vue';
import type { AxiosError } from 'axios';
import { MESSAGES } from '@/constants';

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

/**
 * Handle API errors with user-friendly messages
 */
export const handleApiError = (error: unknown): ApiError => {
  if (error instanceof Error && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<{ message?: string }>;
    const status = axiosError.response?.status;
    const errorMessage = axiosError.response?.data?.message || axiosError.message;

    // Map HTTP status codes to user messages
    switch (status) {
      case 401:
        message.error(MESSAGES.ERROR.UNAUTHORIZED);
        return { message: MESSAGES.ERROR.UNAUTHORIZED, status };
      case 403:
        message.error(MESSAGES.ERROR.FORBIDDEN);
        return { message: MESSAGES.ERROR.FORBIDDEN, status };
      case 404:
        message.error(MESSAGES.ERROR.NOT_FOUND);
        return { message: MESSAGES.ERROR.NOT_FOUND, status };
      case 500:
      case 502:
      case 503:
        message.error(MESSAGES.ERROR.SERVER_ERROR);
        return { message: MESSAGES.ERROR.SERVER_ERROR, status };
      default:
        message.error(errorMessage || MESSAGES.ERROR.NETWORK);
        return { message: errorMessage || MESSAGES.ERROR.NETWORK, status };
    }
  } else if (error instanceof Error) {
    message.error(error.message);
    return { message: error.message };
  } else {
    message.error(MESSAGES.ERROR.NETWORK);
    return { message: MESSAGES.ERROR.NETWORK };
  }
};

/**
 * Try-catch wrapper with error handling
 */
export const tryCatch = async <T>(
  fn: () => Promise<T>,
  errorHandler?: (error: unknown) => void
): Promise<T | null> => {
  try {
    return await fn();
  } catch (error) {
    if (errorHandler) {
      errorHandler(error);
    } else {
      handleApiError(error);
    }
    return null;
  }
};
