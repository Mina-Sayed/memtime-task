import { AlertCircle } from 'lucide-react';
import { getErrorMessage } from '../../lib/utils';

interface ErrorMessageProps {
  error: unknown;
  prefix?: string;
}

export function ErrorMessage({ error, prefix = 'Error' }: ErrorMessageProps) {
  const message = getErrorMessage(error);
  
  return (
    <div 
      role="alert"
      className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 text-red-700"
    >
      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      <span>{prefix}: {message}</span>
    </div>
  );
}
