import { DateString } from '../types/schedule';

/**
 * Format a date to 'YYYY-MM-DD' string
 */
export const formatDate = (year: number, month: number, day: number): DateString => {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

/**
 * Get the number of days in a given month
 */
export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

/**
 * Get the day of week for the first day of a month (0=Sunday, 6=Saturday)
 */
export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month - 1, 1).getDay();
};

/**
 * Get today's date string
 */
export const getToday = (): DateString => {
  const now = new Date();
  return formatDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
};

/**
 * Check if two date strings are the same day
 */
export const isSameDay = (d1: DateString, d2: DateString): boolean => {
  return d1 === d2;
};

/**
 * Weekday labels (starting from Sunday)
 */
export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];
