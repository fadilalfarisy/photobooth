"use client";

import { MotionConfig } from "motion/react";
import { transition } from "./tokens";

/** Hormati prefers-reduced-motion untuk seluruh aplikasi (ARCHITECTURE §5a). */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={transition.base}>
      {children}
    </MotionConfig>
  );
}
