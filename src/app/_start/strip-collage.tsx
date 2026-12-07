"use client";

import { motion, useReducedMotion } from "motion/react";
import { FramePreview } from "@/components/frame-preview";
import { slowFloat } from "@/components/motion";
import { getFrame } from "@/data";

const portrait = (x: number, backdrop: string) =>
  [
    `radial-gradient(ellipse 17% 23% at ${x}% 42%, var(--color-mocha) 97%, transparent 100%)`,
    `radial-gradient(ellipse 40% 34% at ${x}% 104%, var(--color-mocha) 97%, transparent 100%)`,
    backdrop,
  ].join(", ");

/** Isi Slot dekoratif: siluet bernada sepia, tanpa foto sungguhan. */
const TONES = [
  portrait(46, "linear-gradient(165deg, var(--color-cream), var(--color-rose))"),
  portrait(56, "linear-gradient(200deg, var(--color-linen), var(--color-rose))"),
  portrait(40, "linear-gradient(150deg, var(--color-cream), var(--color-line))"),
  portrait(52, "linear-gradient(180deg, var(--color-linen), var(--color-line))"),
];

const STRIPS = [
  { x: "8%", y: "6%", rotate: -7, delay: 0, drift: 10, tones: [0, 1, 2] },
  { x: "38%", y: "2%", rotate: 4, delay: 0.15, drift: -12, tones: [2, 3, 0] },
  { x: "66%", y: "10%", rotate: -2, delay: 0.3, drift: 8, tones: [1, 0, 3] },
];

/**
 * #8 START: kolase tiga photo strip bermat cream, sedikit miring, melayang sangat pelan.
 * Satu-satunya gerak berulang di aplikasi; berhenti bila prefers-reduced-motion.
 */
export function StripCollage() {
  const frame = getFrame("heritage-strip");
  const reduce = useReducedMotion();
  if (!frame) return null;

  return (
    <div aria-hidden className="absolute inset-0">
      {STRIPS.map((s, i) => (
        <motion.div
          key={i}
          className="photo-mat absolute w-[30%] max-w-[190px] p-2"
          style={{ left: s.x, top: s.y }}
          variants={slowFloat({ rotate: s.rotate, drift: s.drift, index: i, delay: s.delay })}
          initial="hidden"
          animate={reduce ? "still" : "floating"}
        >
          <FramePreview
            frame={frame}
            renderEmpty={(slot) => (
              <div className="size-full" style={{ background: TONES[s.tones[slot] ?? 0] }} />
            )}
          />
        </motion.div>
      ))}
    </div>
  );
}
