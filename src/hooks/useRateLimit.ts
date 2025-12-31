import { useContext } from 'react';
import { RateLimitContext, type RateLimitContextValue } from '../context/rateLimitState';

export function useRateLimit(): RateLimitContextValue {
  const context = useContext(RateLimitContext);
  if (!context) {
    throw new Error('useRateLimit must be used within RateLimitProvider');
  }
  return context;
}
