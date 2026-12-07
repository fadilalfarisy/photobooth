"use client";

import { AnimatePresence, motion } from "motion/react";
import { DialogOverlay } from "@/components/dialog-overlay";
import { tickerNumber } from "@/components/motion";

/** E-02 Waktu Habis: tanpa tombol; hitung mundur kecil sebelum alur lanjut sendiri. */
export function TimeUpDialog({ seconds, body }: { seconds: number | null; body: string }) {
  return (
    <DialogOverlay label="Waktu Habis">
      <div className="rounded-lg bg-cream p-10 text-center text-espresso shadow-soft">
        <h2 className="type-h1">Waktu Habis</h2>
        <p className="type-body mx-auto mt-3 max-w-[34ch] text-mocha">{body}</p>
        <div className="relative mt-8 h-16" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {seconds !== null && (
              <motion.span
                key={seconds}
                className="absolute inset-x-0 font-heading text-[56px] leading-none font-medium text-burgundy"
                variants={tickerNumber}
                initial="hidden"
                animate="shown"
                exit="gone"
              >
                {seconds}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DialogOverlay>
  );
}
