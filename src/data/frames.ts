// Frame contoh di public/frames/ (docs/design.md S-04), siap cetak 300 dpi.
// SVG dan koordinat Slot dibuat bersama oleh scripts/generate-frames.mjs; jangan ubah JSON-nya manual.
// Untuk acara lain: ubah EVENT di skrip, lalu jalankan `node scripts/generate-frames.mjs`.
import generated from "./frames.generated.json";
import type { Frame } from "./types";

export const frames: Frame[] = generated as Frame[];

export function getFrame(id: string | null): Frame | undefined {
  return frames.find((f) => f.id === id);
}
