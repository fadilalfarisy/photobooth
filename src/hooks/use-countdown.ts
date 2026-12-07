"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Countdown sebelum jepret (default 3 detik). `value` null berarti tidak sedang berjalan. */
export function useCountdown() {
  const [value, setValue] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setValue(null);
  }, []);

  const start = useCallback(
    (seconds: number, onDone: () => void) => {
      if (timerRef.current) clearInterval(timerRef.current);
      let remaining = seconds;
      setValue(remaining);
      timerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          setValue(null);
          onDone();
        } else {
          setValue(remaining);
        }
      }, 1000);
    },
    [],
  );

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  return { value, isRunning: value !== null, start, cancel };
}
