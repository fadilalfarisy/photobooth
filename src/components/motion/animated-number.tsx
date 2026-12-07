"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { duration, EASE_OUT } from "./tokens";

/** #3 Angka bergulir saat total harga berubah. Teks akhir selalu benar walau animasi dilewati. */
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    const node = ref.current;
    if (!node || from === value || reduce) {
      if (node) node.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: duration.slow,
      ease: EASE_OUT,
      onUpdate: (v) => {
        node.textContent = format(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, format, reduce]);

  return <span ref={ref}>{format(value)}</span>;
}
