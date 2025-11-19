/**
 * Date Formatting Utilities
 */

import dayjs, { type Dayjs } from 'dayjs';
import { APP_CONFIG } from '@/config';

export type DateInput = string | number | Date | Dayjs;

/**
 * Format date for display
 */
export const formatDate = (date: DateInput, format?: string): string => {
  if (!date) return '';
  return dayjs(date).format(format || APP_CONFIG.dateFormat.display);
};

/**
 * Format date with time for display
 */
export const formatDateTime = (date: DateInput): string => {
  if (!date) return '';
  return dayjs(date).format(APP_CONFIG.dateFormat.displayWithTime);
};

/**
 * Format date for API requests
 */
export const formatDateForApi = (date: DateInput): string => {
  if (!date) return '';
  return dayjs(date).format(APP_CONFIG.dateFormat.api);
};

/**
 * Format date with time for API requests
 */
export const formatDateTimeForApi = (date: DateInput): string => {
  if (!date) return '';
  return dayjs(date).format(APP_CONFIG.dateFormat.apiWithTime);
};

/**
 * Get relative time (e.g., "2 hours ago")
 */
export const getRelativeTime = (date: DateInput): string => {
  if (!date) return '';
  return dayjs(date).fromNow();
};

/**
 * Check if date is today
 */
export const isToday = (date: DateInput): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

/**
 * Check if date is in the past
 */
export const isPast = (date: DateInput): boolean => {
  return dayjs(date).isBefore(dayjs());
};

/**
 * Check if date is in the future
 */
export const isFuture = (date: DateInput): boolean => {
  return dayjs(date).isAfter(dayjs());
};
