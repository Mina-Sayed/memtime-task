/**
 * Application-wide constants
 */

/** API Configuration */
const requireEnv = (value: string | undefined, name: string): string => {
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
};

export const API_BASE_URL = requireEnv(import.meta.env.VITE_API_BASE_URL, 'VITE_API_BASE_URL');
export const API_KEY = requireEnv(import.meta.env.VITE_API_KEY, 'VITE_API_KEY');

/** Rate Limiting */
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 15;
export const RATE_LIMIT_MAX_RETRIES = 3;
export const RATE_LIMIT_QUEUE_DELAY_MS = 100;

/** Pagination */
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

/** Cache Timing */
export const CACHE_STALE_TIME_HIERARCHY = 5 * 60 * 1000; // 5 minutes
export const CACHE_STALE_TIME_ENTRIES = 30 * 1000; // 30 seconds
