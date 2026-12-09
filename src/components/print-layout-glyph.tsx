import type { PrintLayout } from "@/data";
import { cn } from "@/lib/utils";

type Rect = { x: number; y: number; w: number; h: number };

/** Kertas dalam satuan 1 = 0,1 in: strip 2x6 in = 20x60, 4R (4x6 in) = 40x60. */
const SHEETS: Record<PrintLayout, { w: number; slots: Rect[]; cut?: number }> = {
  strip: {
    w: 20,
    slots: [0, 1, 2, 3].map((i) => ({ x: 2, y: 2 + i * 12.5, w: 16, h: 11 })),
  },
  "double-strip": {
    w: 40,
    // Dua strip identik, dipotong di tengah.
    slots: [2, 22].flatMap((x) =>
      [0, 1, 2, 3].map((i) => ({ x, y: 2 + i * 12.5, w: 16, h: 11 })),
    ),
    cut: 20,
  },
  grid: {
    w: 40,
    slots: [
      { x: 2.5, y: 2.5, w: 16.5, h: 22 },
      { x: 21, y: 2.5, w: 16.5, h: 22 },
      { x: 2.5, y: 26.5, w: 16.5, h: 22 },
      { x: 21, y: 26.5, w: 16.5, h: 22 },
    ],
  },
  single: {
    w: 40,
    slots: [{ x: 4, y: 4, w: 32, h: 40 }],
  },
};

/**
 * Gambar kecil kertas cetak sebuah Paket, dengan tinggi sama untuk semua format
 * sehingga strip terlihat sempit dan 4R terlihat lebar seperti aslinya.
 * Memakai currentColor agar ikut berubah saat kartu dipilih.
 */
export function PrintLayoutGlyph({
  layout,
  className,
}: {
  layout: PrintLayout;
  className?: string;
}) {
  const sheet = SHEETS[layout];
  return (
    <svg
      viewBox={`0 0 ${sheet.w} 60`}
      className={cn("h-28 w-auto overflow-visible", className)}
      aria-hidden
    >
      <rect
        x={0}
        y={0}
        width={sheet.w}
        height={60}
        rx={1}
        className="fill-current opacity-[0.06]"
      />
      <rect
        x={0.25}
        y={0.25}
        width={sheet.w - 0.5}
        height={59.5}
        rx={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.5}
        className="opacity-30"
      />
      {sheet.slots.map((s, i) => (
        <rect
          key={i}
          x={s.x}
          y={s.y}
          width={s.w}
          height={s.h}
          rx={0.5}
          className="fill-current opacity-25"
        />
      ))}
      {sheet.cut !== undefined && (
        <line
          x1={sheet.cut}
          x2={sheet.cut}
          y1={1}
          y2={59}
          stroke="currentColor"
          strokeWidth={0.4}
          strokeDasharray="1.5 1.5"
          className="opacity-50"
        />
      )}
    </svg>
  );
}
