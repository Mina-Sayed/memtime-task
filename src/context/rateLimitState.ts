import { createContext } from 'react';

export interface RateLimitState {
  isLimited: boolean;
  resetTime: number | null;
  secondsLeft: number;
}

export interface RateLimitContextValue extends RateLimitState {
  triggerRateLimit: (resetTime: number) => void;
  dismiss: () => void;
}

export const RateLimitContext = createContext<RateLimitContextValue | null>(null);
