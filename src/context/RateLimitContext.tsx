import { useState, useCallback, useEffect, type ReactNode } from 'react';
import { RateLimitContext } from './rateLimitState';

export function RateLimitProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    isLimited: false,
    resetTime: null as number | null,
    secondsLeft: 0,
  });

  const triggerRateLimit = useCallback((resetTime: number) => {
    setState({
      isLimited: true,
      resetTime,
      secondsLeft: Math.max(0, Math.ceil((resetTime - Date.now()) / 1000)),
    });
  }, []);

  const dismiss = useCallback(() => {
    setState({ isLimited: false, resetTime: null, secondsLeft: 0 });
  }, []);

  useEffect(() => {
    if (!state.isLimited || !state.resetTime) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, Math.ceil((state.resetTime! - now) / 1000));
      
      if (left === 0) {
        setState({ isLimited: false, resetTime: null, secondsLeft: 0 });
      } else {
        setState((prev) => ({ ...prev, secondsLeft: left }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isLimited, state.resetTime]);

  return (
    <RateLimitContext.Provider value={{ ...state, triggerRateLimit, dismiss }}>
      {children}
    </RateLimitContext.Provider>
  );
}
