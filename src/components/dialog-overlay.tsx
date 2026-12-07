"use client";

import { motion } from "motion/react";
import { dialogPanel, overlay } from "@/components/motion";

/**
 * #9 Overlay espresso 70% + panel yang naik sedikit. Untuk E-02 (Waktu Habis) dan E-03.
 * Tidak bisa ditutup dengan tap di luar: keduanya keadaan alur, bukan popup opsional.
 */
export function DialogOverlay({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <motion.div
      variants={overlay}
      initial="hidden"
      animate="shown"
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/70 p-10"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        variants={dialogPanel}
        className="light w-full max-w-[560px]"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
