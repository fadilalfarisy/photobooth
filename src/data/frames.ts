// Frame contoh di public/frames/ (docs/design.md S-04), siap cetak 300 dpi.
// SVG dan koordinat Slot dibuat bersama oleh scripts/generate-frames.mjs; jangan ubah JSON-nya manual.
// Untuk acara lain: ubah EVENT di skrip, lalu jalankan `node scripts/generate-frames.mjs`.
import generated from "./frames.generated.json";
import type { Frame, Package } from "./types";

export const frames: Frame[] = generated as Frame[];

export function getFrame(id: string | null): Frame | undefined {
  return frames.find((f) => f.id === id);
}

/** Frame yang boleh dipilih untuk Paket ini, menurut format cetaknya (mis. Paket strip 1x4 hanya frame strip). */
export function framesForPackage(pkg: Package | undefined): Frame[] {
  return pkg ? frames.filter((f) => f.layouts.includes(pkg.layout)) : frames;
}

/** Jumlah foto yang diambil per sesi: Slot ulangan (`photo`) tidak dihitung. */
export function photoCount(frame: Frame): number {
  return frame.slots.filter((s) => s.photo === undefined).length;
}
