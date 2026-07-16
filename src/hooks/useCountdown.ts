import { useState, useEffect, useRef, useCallback } from 'react';

interface UseCountdownResult {
  seconds: number;
  isActive: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

/**
 * Custom hook for managing a countdown timer.
 * 
 * @param initialSeconds The number of seconds to count down from.
 * @param onExpire Optional callback triggered when the countdown reaches 0.
 */
export function useCountdown(
  initialSeconds: number,
  onExpire?: () => void
): UseCountdownResult {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);
  const onExpireRef = useRef(onExpire);

  // Sync the latest onExpire callback without restarting the timer
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // If the initialSeconds changes from outside, reset the timer
  useEffect(() => {
    setSeconds(initialSeconds);
    setIsActive(false);
  }, [initialSeconds]);

  // Main countdown effect
  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  // Monitor when seconds reaches 0 to trigger the onExpire callback and stop active state
  useEffect(() => {
    if (seconds === 0 && isActive) {
      setIsActive(false);
      if (onExpireRef.current) {
        onExpireRef.current();
      }
    }
  }, [seconds, isActive]);

  const start = useCallback(() => {
    if (seconds > 0) {
      setIsActive(true);
    }
  }, [seconds]);

  const pause = useCallback(() => {
    setIsActive(false);
  }, []);

  const reset = useCallback(() => {
    setIsActive(false);
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  return { seconds, isActive, start, pause, reset };
}
