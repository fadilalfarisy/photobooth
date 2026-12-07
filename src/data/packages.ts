// PLACEHOLDER: semua nama, harga, dan durasi adalah data dummy (docs/design.md S-02).
import type { Package } from "./types";

export const packages: Package[] = [
  {
    id: "classic",
    name: "Classic",
    basePrice: 25_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 8,
    sessionDurationSec: 5 * 60,
  },
  {
    id: "signature",
    name: "Signature",
    basePrice: 35_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 8,
    sessionDurationSec: 8 * 60,
  },
  {
    id: "grand",
    name: "Grand",
    basePrice: 50_000,
    includedPrints: 2,
    extraPrintPrice: 5_000,
    maxPrints: 10,
    sessionDurationSec: 12 * 60,
  },
];

export function getPackage(id: string | null): Package | undefined {
  return packages.find((p) => p.id === id);
}
