// PLACEHOLDER: desain frame di public/frames/ adalah dummy (docs/design.md S-04).
// SVG dibuat dari koordinat Slot di bawah oleh scripts/generate-frames.mjs; ubah keduanya bersamaan.
import type { Frame } from "./types";

export const frames: Frame[] = [
  {
    id: "heritage-strip",
    name: "Heritage Strip",
    src: "/frames/heritage-strip.svg",
    paper: "burgundy",
    width: 600,
    height: 1800,
    slots: [
      { x: 48, y: 48, width: 504, height: 400 },
      { x: 48, y: 480, width: 504, height: 400 },
      { x: 48, y: 912, width: 504, height: 400 },
    ],
  },
  {
    id: "grand-portrait",
    name: "Grand Portrait",
    src: "/frames/grand-portrait.svg",
    paper: "cream",
    width: 1200,
    height: 1800,
    slots: [{ x: 96, y: 96, width: 1008, height: 1300 }],
  },
  {
    id: "gallery-grid",
    name: "Gallery Grid",
    src: "/frames/gallery-grid.svg",
    paper: "cream",
    width: 1200,
    height: 1800,
    slots: [
      { x: 72, y: 72, width: 516, height: 640 },
      { x: 612, y: 72, width: 516, height: 640 },
      { x: 72, y: 736, width: 516, height: 640 },
      { x: 612, y: 736, width: 516, height: 640 },
    ],
  },
  {
    id: "monogram",
    name: "Monogram",
    src: "/frames/monogram.svg",
    paper: "burgundy",
    width: 1200,
    height: 1800,
    slots: [
      { x: 96, y: 96, width: 1008, height: 620 },
      { x: 96, y: 748, width: 1008, height: 620 },
    ],
  },
];

export function getFrame(id: string | null): Frame | undefined {
  return frames.find((f) => f.id === id);
}
