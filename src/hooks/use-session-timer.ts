"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Timer Waktu Foto berbasis waktu mulai (`startedAt`, epoch ms), agar tetap akurat walau tab tersendat
 * atau halaman dimuat ulang. `startedAt` null berarti timer belum berjalan.
 * Waktu Foto mulai saat customer masuk /foto (ARCHITECTURE §5). Jam dibaca hanya di interval.
 */
export function useSessionTimer(
  durationSec: number,
  startedAt: number | null,
  onExpire?: () => void,
) {
  const [now, setNow] = useState<number | null>(null);
  const onExpireRef = useRef(onExpire);
  const firedRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (startedAt === null) return;
    firedRef.current = false;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [startedAt]);

  const remainingSec =
    startedAt === null || now === null
      ? durationSec
      : Math.max(0, durationSec - Math.floor((now - startedAt) / 1000));
  const isExpired = startedAt !== null && now !== null && remainingSec === 0;

  useEffect(() => {
    if (isExpired && !firedRef.current) {
      firedRef.current = true;
      onExpireRef.current?.();
    }
  }, [isExpired]);

  return { remainingSec, isExpired };
}
