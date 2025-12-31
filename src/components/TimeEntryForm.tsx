import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { toDatetimeLocalValue, getErrorMessage } from '../lib/utils';
import type { TimeEntry, TimeEntryInput } from '../types';

/** Form state (all strings for controlled inputs) */
interface FormState {
  taskId: string;
  comment: string;
  start: string;
  end: string;
}

/** Validation result */
interface ValidationResult {
  isValid: boolean;
  error?: string;
  payload?: TimeEntryInput;
}

function getFormStateFromEntry(entry?: TimeEntry | null): FormState {
  if (!entry) {
    return { taskId: '', comment: '', start: '', end: '' };
  }
  return {
    taskId: String(entry.taskId),
    comment: entry.comment,
    start: toDatetimeLocalValue(entry.start),
    end: toDatetimeLocalValue(entry.end),
  };
}

/**
 * Validates form data and returns parsed payload if valid
 */
function validateFormData(data: FormState): ValidationResult {
  const taskId = Number(data.taskId);
  
  if (!Number.isFinite(taskId) || taskId <= 0) {
    return { isValid: false, error: 'Task ID must be a positive number.' };
  }

  if (!data.comment.trim()) {
    return { isValid: false, error: 'Comment is required.' };
  }

  if (!data.start || !data.end) {
    return { isValid: false, error: 'Start and end time are required.' };
  }

  const startDate = new Date(data.start);
  const endDate = new Date(data.end);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return { isValid: false, error: 'Start and end time must be valid dates.' };
  }

  if (endDate.getTime() <= startDate.getTime()) {
    return { isValid: false, error: 'End time must be after start time.' };
  }

  return {
    isValid: true,
    payload: {
      taskId,
      comment: data.comment.trim(),
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    },
  };
}

interface TimeEntryFormProps {
  /** Entry to edit (null for create mode) */
  editEntry?: TimeEntry | null;
  /** Called when user cancels editing */
  onCancel?: () => void;
  /** Called after successful create/update */
  onSuccess?: () => void;
}

function TimeEntryFormInner({ editEntry, onCancel, onSuccess }: TimeEntryFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!editEntry;

  const [formData, setFormData] = useState<FormState>(() => getFormStateFromEntry(editEntry));
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: TimeEntryInput) => apiClient.createTimeEntry(data),
    onSuccess: (newEntry) => {
      queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
      setSuccessMessage(`Time entry created successfully with ID: ${newEntry.id}`);
      setFormData({ taskId: '', comment: '', start: '', end: '' });
      onSuccess?.();
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: TimeEntryInput) => apiClient.updateTimeEntry(editEntry!.id, data),
    onSuccess: (updatedEntry) => {
      queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
      setSuccessMessage(`Time entry #${updatedEntry.id} updated successfully`);
      onSuccess?.();
    },
  });

  const mutation = isEditing ? updateMutation : createMutation;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setValidationError(null);
    mutation.reset();

    const result = validateFormData(formData);
    if (!result.isValid) {
      setValidationError(result.error!);
      return;
    }

    mutation.mutate(result.payload!);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error when user starts typing
    if (validationError) setValidationError(null);
    if (successMessage) setSuccessMessage(null);
    if (mutation.error) mutation.reset();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800">
          {isEditing ? `Edit Time Entry #${editEntry.id}` : 'Create New Time Entry'}
        </h2>
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={mutation.isPending}
            className="text-gray-500 hover:text-gray-700 p-1 rounded focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Cancel editing"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Success Message */}
      {successMessage && (
        <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
          <CheckCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {successMessage}
        </div>
      )}

      {/* Validation Error */}
      {validationError && (
        <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {validationError}
        </div>
      )}

      {/* API Error */}
      {mutation.error && (
        <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {getErrorMessage(mutation.error)}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Task ID */}
        <div>
          <label htmlFor="taskId" className="block text-sm font-medium text-gray-700 mb-1">
            Task ID <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="taskId"
            name="taskId"
            value={formData.taskId}
            onChange={handleChange}
            required
            min="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter task ID"
          />
        </div>

        {/* Comment */}
        <div>
          <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
            Comment <span className="text-red-500">*</span>
          </label>
          <textarea
            id="comment"
            name="comment"
            value={formData.comment}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Describe what you worked on"
          />
        </div>

        {/* Start/End Times */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="start" className="block text-sm font-medium text-gray-700 mb-1">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              id="start"
              name="start"
              value={formData.start}
              onChange={handleChange}
              required
              max={formData.end || undefined}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="end" className="block text-sm font-medium text-gray-700 mb-1">
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              id="end"
              name="end"
              value={formData.end}
              onChange={handleChange}
              required
              min={formData.start || undefined}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            {isEditing ? 'Update Entry' : 'Create Entry'}
          </button>

          {isEditing && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={mutation.isPending}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function TimeEntryForm(props: TimeEntryFormProps) {
  return <TimeEntryFormInner key={props.editEntry?.id ?? 'new'} {...props} />;
}
