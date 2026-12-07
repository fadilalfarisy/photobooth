"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Panggil `onIdle` setelah `ms` tanpa sentuhan atau tombol. Setiap sentuhan mengulang hitungan.
 * Mengembalikan sisa detik, untuk ditampilkan bila perlu (mis. Selesai: "dalam 30 detik").
 * Jam dibaca hanya di effect/interval, tidak saat render.
 */
export function useIdleTimeout(ms: number, onIdle: () => void): number {
  const onIdleRef = useRef(onIdle);
  const [remainingSec, setRemainingSec] = useState(() => Math.ceil(ms / 1000));

  useEffect(() => {
    onIdleRef.current = onIdle;
  }, [onIdle]);

  useEffect(() => {
    let deadline = Date.now() + ms;
    let fired = false;
    const reset = () => {
      deadline = Date.now() + ms;
    };
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSec(left);
      if (left === 0 && !fired) {
        fired = true;
        onIdleRef.current();
      }
    };
    const events = ["pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    const id = setInterval(tick, 250);
    return () => {
      clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [ms]);

  return remainingSec;
}
