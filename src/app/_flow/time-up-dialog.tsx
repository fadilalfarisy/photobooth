"use client";

import { AnimatePresence, motion } from "motion/react";
import { tickerNumber } from "@/components/motion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * E-02 Waktu Habis: tanpa tombol; hitung mundur kecil sebelum alur lanjut sendiri.
 * Tidak bisa ditutup: ini keadaan alur, bukan popup opsional.
 */
export function TimeUpDialog({ seconds, body }: { seconds: number | null; body: string }) {
  return (
    <Dialog open disablePointerDismissal onOpenChange={() => {}}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Waktu Habis</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        <div className="relative h-14" aria-live="polite">
          <AnimatePresence mode="popLayout">
            {seconds !== null && (
              <motion.span
                key={seconds}
                className="type-figure absolute inset-x-0 text-center text-5xl"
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
      </DialogContent>
    </Dialog>
  );
}
