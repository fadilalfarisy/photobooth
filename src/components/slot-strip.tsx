"use client";

import { AnimatePresence, motion } from "motion/react";
import { slotDrop } from "@/components/motion";
import { cn } from "@/lib/utils";

/**
 * Deretan thumbnail, satu per Slot: terisi / sedang / kosong (design.md §6).
 * Thumbnail baru "jatuh" ke tempatnya (#5).
 */
export function SlotStrip({
  photos,
  slotCount,
  current,
  filterCss = "none",
  renderBelow,
  className,
}: {
  photos: readonly (string | null | undefined)[];
  slotCount: number;
  /** Slot yang sedang diambil; null jika tidak ada. */
  current: number | null;
  filterCss?: string;
  /** Aksi di bawah tiap thumbnail, mis. tombol "Ulangi" di Preview. */
  renderBelow?: (index: number) => React.ReactNode;
  className?: string;
}) {
  return (
    <ol className={cn("flex flex-wrap gap-4", className)} aria-label="Slot foto">
      {Array.from({ length: slotCount }, (_, i) => {
        const photo = photos[i];
        const isCurrent = i === current;
        return (
          <li key={i} className="flex flex-col items-center gap-2">
            <div
              aria-label={`Slot ${i + 1}: ${photo ? "terisi" : isCurrent ? "berikutnya" : "kosong"}`}
              className={cn(
                "relative flex aspect-[4/3] w-28 items-center justify-center overflow-hidden rounded-sm",
                !photo && !isCurrent && "border border-dashed border-line dark:border-rose/70",
                isCurrent && !photo && "border-2 border-primary",
              )}
            >
              <AnimatePresence mode="popLayout">
                {photo ? (
                  <motion.img
                    key={photo.slice(-32)}
                    variants={slotDrop}
                    initial="hidden"
                    animate="shown"
                    exit={{ opacity: 0 }}
                    src={photo}
                    alt=""
                    className="size-full object-cover"
                    style={{ filter: filterCss }}
                  />
                ) : (
                  <span className="font-heading text-xl text-muted-foreground italic">{i + 1}</span>
                )}
              </AnimatePresence>
            </div>
            {renderBelow?.(i)}
          </li>
        );
      })}
    </ol>
  );
}
