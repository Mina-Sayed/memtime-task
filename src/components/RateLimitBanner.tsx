import { AlertCircle, X } from 'lucide-react';
import { useRateLimit } from '../hooks/useRateLimit';

/**
 * Banner displayed when API rate limit is exceeded
 * Shows countdown until retry
 */
export function RateLimitBanner() {
  const { isLimited, secondsLeft, dismiss } = useRateLimit();

  if (!isLimited) return null;

  return (
    <div 
      role="alert"
      className="bg-yellow-50 border-b border-yellow-200 px-4 py-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-2 text-yellow-800">
        <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
        <span className="text-sm font-medium">
          Rate limit exceeded. Retrying in {secondsLeft} second{secondsLeft !== 1 ? 's' : ''}…
        </span>
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="text-yellow-600 hover:text-yellow-800 p-1 rounded"
        aria-label="Dismiss rate limit warning"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
