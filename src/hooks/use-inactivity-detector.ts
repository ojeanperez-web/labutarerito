import { useEffect, useRef, useCallback, useState } from 'react';

interface UseInactivityDetectorOptions {
  thresholdMinutes: number;
  enabled: boolean;
  hasFocusSession: boolean;
  onInactive: () => void;
}

export function useInactivityDetector({
  thresholdMinutes,
  enabled,
  hasFocusSession,
  onInactive,
}: UseInactivityDetectorOptions) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [suppressed, setSuppressed] = useState(false);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!enabled || suppressed || hasFocusSession) return;

    timerRef.current = setTimeout(() => {
      onInactive();
    }, thresholdMinutes * 60 * 1000);
  }, [thresholdMinutes, enabled, suppressed, hasFocusSession, onInactive]);

  const suppressForToday = useCallback(() => {
    setSuppressed(true);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (!enabled || suppressed || hasFocusSession) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const events = ['mousedown', 'keydown', 'mousemove', 'touchstart', 'scroll'];

    const handler = () => resetTimer();

    events.forEach(evt => window.addEventListener(evt, handler, { passive: true }));
    resetTimer(); // Start initial timer

    return () => {
      events.forEach(evt => window.removeEventListener(evt, handler));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, suppressed, hasFocusSession, resetTimer]);

  return { suppressForToday, isSuppressed: suppressed };
}
