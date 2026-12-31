import { useCallback, useEffect, useRef } from 'react';

export const MESSENGER_IDLE_MS = 60_000;

export function useIdleTimeout(
  onIdle: () => void,
  enabled: boolean,
  timeoutMs = MESSENGER_IDLE_MS,
) {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clearIdle = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const resetIdle = useCallback(() => {
    clearIdle();
    if (!enabled) {
      return;
    }
    timerRef.current = setTimeout(() => {
      onIdleRef.current();
    }, timeoutMs);
  }, [clearIdle, enabled, timeoutMs]);

  useEffect(() => {
    if (enabled) {
      resetIdle();
    } else {
      clearIdle();
    }
    return clearIdle;
  }, [clearIdle, enabled, resetIdle]);

  return resetIdle;
}
