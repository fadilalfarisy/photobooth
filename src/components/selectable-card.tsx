"use client";

import { AnimatePresence, motion } from "motion/react";
import { tagReveal } from "@/components/motion";
import { cn } from "@/lib/utils";

/**
 * Kartu pilihan (paket, frame, metode bayar). Terpilih = border double-rule + tag "TERPILIH".
 * Dipakai di dalam grup `role="radiogroup"`.
 */
export function SelectableCard({
  selected,
  onSelect,
  label,
  className,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  /** Nama yang dibacakan screen reader. */
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onSelect}
      className={cn(
        "relative flex min-h-16 flex-col rounded-lg border border-border bg-linen p-6 text-left transition-[box-shadow,outline-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.99]",
        selected ? "double-rule border-transparent" : "hover:border-mocha/50",
        className,
      )}
    >
      <AnimatePresence>
        {selected && (
          <motion.span
            key="tag"
            variants={tagReveal}
            initial="hidden"
            animate="shown"
            exit="hidden"
            className="type-overline absolute top-0 right-6 -translate-y-1/2 rounded-sm bg-burgundy px-2.5 py-1 text-cream"
          >
            Terpilih
          </motion.span>
        )}
      </AnimatePresence>
      {children}
    </button>
  );
}
