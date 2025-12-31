import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Clock, Loader2 } from 'lucide-react';
import { apiClient } from '../api/client';
import { LoadingSpinner, ErrorMessage, EmptyState } from './ui';
import { formatDateTime } from '../lib/utils';
import { DEFAULT_PAGE_SIZE, CACHE_STALE_TIME_ENTRIES } from '../lib/constants';
import type { TimeEntry } from '../types';

interface TimeEntriesListProps {
  onEdit?: (entry: TimeEntry) => void;
}

export function TimeEntriesList({ onEdit }: TimeEntriesListProps) {
  const [page, setPage] = useState(0);

  const { data: entries, isLoading, error, isFetching } = useQuery({
    queryKey: ['timeEntries', page, DEFAULT_PAGE_SIZE],
    queryFn: () => apiClient.getTimeEntries({ 
      limit: DEFAULT_PAGE_SIZE, 
      offset: page * DEFAULT_PAGE_SIZE 
    }),
    staleTime: CACHE_STALE_TIME_ENTRIES,
  });

  if (isLoading) {
    return <LoadingSpinner message="Loading time entries..." />;
  }

  if (error) {
    return <ErrorMessage error={error} prefix="Error loading time entries" />;
  }

  const hasEntries = entries && entries.length > 0;
  const hasMorePages = entries && entries.length >= DEFAULT_PAGE_SIZE;

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Clock className="w-5 h-5" aria-hidden="true" />
          Time Entries
        </h2>
        {isFetching && (
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-label="Refreshing..." />
        )}
      </div>

      {/* Table or Empty State */}
      {!hasEntries ? (
        <EmptyState message="No time entries found" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Task ID
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comment
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created At
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{entry.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-900">{entry.taskId}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate" title={entry.comment}>
                    {entry.comment}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(entry.start)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(entry.end)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(entry.createdAt)}</td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      type="button"
                      onClick={() => onEdit?.(entry)}
                      className="text-blue-600 hover:text-blue-800 font-medium focus:outline-none focus:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="p-4 border-t border-gray-200 flex items-center justify-between">
        <span className="text-sm text-gray-600">
          Page {page + 1}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasMorePages}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Next
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
