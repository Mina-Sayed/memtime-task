/**
 * API Client for Memtime Integration
 * 
 * Features:
 * - Bearer token authentication
 * - Request queue with rate limiting (15 req/min)
 * - Automatic retry with exponential backoff on 429
 * - Typed error handling
 */

import type { Client, Project, Task, TimeEntry, TimeEntryInput, PaginationParams } from '../types';
import {
  API_BASE_URL,
  API_KEY,
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_MAX_RETRIES,
  RATE_LIMIT_QUEUE_DELAY_MS,
} from '../lib/constants';
import { delay } from '../lib/utils';

/** Custom error class for API errors */
export class ApiError extends Error {
  status: number;
  isRateLimited: boolean;

  constructor(message: string, status: number, isRateLimited = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isRateLimited = isRateLimited;
  }
}

/** Rate limit event callback type */
type RateLimitCallback = (resetTime: number) => void;

/**
 * Request queue with rate limiting
 * Properly tracks async operations to prevent exceeding limits
 */
class RequestQueue {
  private queue: Array<{
    execute: () => Promise<void>;
    resolve: (value: unknown) => void;
    reject: (error: unknown) => void;
  }> = [];
  private inFlight = 0;
  private windowStart = Date.now();
  private requestsInWindow = 0;
  private processing = false;

  async enqueue<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({
        execute: async () => {
          try {
            const result = await fn();
            resolve(result as T);
          } catch (error) {
            reject(error);
          }
        },
        resolve: resolve as (value: unknown) => void,
        reject,
      });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const now = Date.now();
      
      // Reset window if expired
      if (now - this.windowStart >= RATE_LIMIT_WINDOW_MS) {
        this.windowStart = now;
        this.requestsInWindow = 0;
      }

      // Check if we can make a request
      if (this.inFlight >= RATE_LIMIT_MAX_REQUESTS || this.requestsInWindow >= RATE_LIMIT_MAX_REQUESTS) {
        const waitTime = Math.max(100, RATE_LIMIT_WINDOW_MS - (now - this.windowStart));
        await delay(Math.min(waitTime, 5000));
        continue;
      }

      const item = this.queue.shift();
      if (!item) break;

      this.inFlight++;
      this.requestsInWindow++;

      // Execute and wait for completion before continuing
      try {
        await item.execute();
      } finally {
        this.inFlight--;
      }

      // Small delay between requests to avoid bursting
      if (this.queue.length > 0) {
        await delay(RATE_LIMIT_QUEUE_DELAY_MS);
      }
    }

    this.processing = false;
  }
}

const requestQueue = new RequestQueue();

/** Global rate limit callback - set by RateLimitProvider */
let onRateLimitCallback: RateLimitCallback | undefined;

export function setOnRateLimit(cb: RateLimitCallback): () => void {
  onRateLimitCallback = cb;
  return () => {
    if (onRateLimitCallback === cb) {
      onRateLimitCallback = undefined;
    }
  };
}

/**
 * Main API client class
 */
class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await requestQueue.enqueue(() =>
      fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })
    );

    // Handle rate limiting with retry
    if (response.status === 429 && retryCount < RATE_LIMIT_MAX_RETRIES) {
      const retryAfter = response.headers.get('Retry-After');
      const waitMs = retryAfter
        ? parseInt(retryAfter, 10) * 1000
        : Math.pow(2, retryCount + 1) * 1000;
      
      const resetTime = Date.now() + waitMs;
      onRateLimitCallback?.(resetTime);
      
      await delay(waitMs);
      return this.request(endpoint, options, retryCount + 1);
    }

    // Handle errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      const message = errorData.error || `HTTP ${response.status}`;
      throw new ApiError(message, response.status, response.status === 429);
    }

    return response.json();
  }

  private buildQueryString(params: PaginationParams): string {
    const searchParams = new URLSearchParams();
    if (params.limit !== undefined) searchParams.set('limit', String(params.limit));
    if (params.offset !== undefined) searchParams.set('offset', String(params.offset));
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.order) searchParams.set('order', params.order);
    const query = searchParams.toString();
    return query ? `?${query}` : '';
  }

  // ─── Clients ───────────────────────────────────────────────────────────────

  async getClients(params: PaginationParams = {}): Promise<Client[]> {
    return this.request<Client[]>(`/clients${this.buildQueryString(params)}`);
  }

  async getClient(id: number): Promise<Client> {
    return this.request<Client>(`/clients/${id}`);
  }

  // ─── Projects ──────────────────────────────────────────────────────────────

  async getClientProjects(clientId: number, params: PaginationParams = {}): Promise<Project[]> {
    return this.request<Project[]>(`/clients/${clientId}/projects${this.buildQueryString(params)}`);
  }

  async getProject(id: number): Promise<Project> {
    return this.request<Project>(`/projects/${id}`);
  }

  // ─── Tasks ─────────────────────────────────────────────────────────────────

  async getProjectTasks(projectId: number, params: PaginationParams = {}): Promise<Task[]> {
    return this.request<Task[]>(`/projects/${projectId}/tasks${this.buildQueryString(params)}`);
  }

  async getTask(id: number): Promise<Task> {
    return this.request<Task>(`/tasks/${id}`);
  }

  // ─── Time Entries ──────────────────────────────────────────────────────────

  async getTimeEntries(params: PaginationParams = {}): Promise<TimeEntry[]> {
    return this.request<TimeEntry[]>(`/time-entries${this.buildQueryString(params)}`);
  }

  async getTimeEntry(id: number): Promise<TimeEntry> {
    return this.request<TimeEntry>(`/time-entries/${id}`);
  }

  async createTimeEntry(data: TimeEntryInput): Promise<TimeEntry> {
    return this.request<TimeEntry>('/time-entries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTimeEntry(id: number, data: TimeEntryInput): Promise<TimeEntry> {
    return this.request<TimeEntry>(`/time-entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ id, ...data }),
    });
  }

  async deleteTimeEntry(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/time-entries/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();
