/**
 * Shared type definitions for the Memtime Integration API
 */

/** Common status values used across entities */
export type EntityStatus = 'active' | 'inactive' | 'archived';

/** Base interface for all API entities with common fields */
export interface BaseEntity {
  id: number;
  createdAt: string;
  updatedAt: string;
}

/** Client entity */
export interface Client extends BaseEntity {
  name: string;
  description: string;
  status: EntityStatus;
}

/** Project entity */
export interface Project extends BaseEntity {
  clientId: number;
  name: string;
  status: EntityStatus;
}

/** Task entity */
export interface Task extends BaseEntity {
  parent: number;
  name: string;
  status: EntityStatus;
}

/** Time entry entity */
export interface TimeEntry extends BaseEntity {
  taskId: number;
  userId: string;
  comment: string;
  start: string;
  end: string;
}

/** Input for creating/updating a time entry */
export interface TimeEntryInput {
  taskId: number;
  comment: string;
  start: string;
  end: string;
}

/** Pagination parameters for list endpoints */
export interface PaginationParams {
  limit?: number;
  offset?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

/** Standard API error response */
export interface ApiErrorResponse {
  error: string;
}
