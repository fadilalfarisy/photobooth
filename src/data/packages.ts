// PLACEHOLDER: harga dan durasi adalah data dummy (docs/design.md S-02).
// Paket dibedakan menurut format cetak; `layout` dipakai untuk gambar kecil di kartu Paket.
import type { Package } from "./types";

export const packages: Package[] = [
  {
    id: "strip",
    name: "Strip 1x4",
    layout: "strip",
    basePrice: 25_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 8,
    sessionDurationSec: 8 * 60,
  },
  {
    id: "double-strip",
    name: "2x4",
    layout: "double-strip",
    basePrice: 35_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 8,
    sessionDurationSec: 8 * 60,
  },
  {
    id: "grid",
    name: "Grid 2x2",
    layout: "grid",
    basePrice: 35_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 8,
    sessionDurationSec: 8 * 60,
  },
  {
    id: "single",
    name: "Single",
    layout: "single",
    basePrice: 30_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 10,
    sessionDurationSec: 8 * 60,
  },
];

export function getPackage(id: string | null): Package | undefined {
  return packages.find((p) => p.id === id);
}
