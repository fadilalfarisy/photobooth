// Fungsi murni, tanpa React. Bisa dites unit tanpa browser.
import type { Package } from "@/data";

export function extraPrintCount(pkg: Package, printCount: number): number {
  return Math.max(0, printCount - pkg.includedPrints);
}

/** Total bayar = harga dasar + (lembar di atas jatah x harga per lembar). AC-02.2, AC-02.3. */
export function calculateTotal(pkg: Package, printCount: number): number {
  return pkg.basePrice + extraPrintCount(pkg, printCount) * pkg.extraPrintPrice;
}

/** Batas stepper Cetakan: minimal jatah Paket, maksimal `maxPrints`. */
export function clampPrintCount(pkg: Package, printCount: number): number {
  return Math.min(pkg.maxPrints, Math.max(pkg.includedPrints, printCount));
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(amount: number): string {
  return rupiah.format(amount);
}
