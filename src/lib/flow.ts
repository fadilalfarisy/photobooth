// Guard alur customer yang linear (docs/wireframes.md §2). Fungsi murni, tanpa React.

export type FlowRoute =
  | "/"
  | "/paket"
  | "/bayar"
  | "/frame"
  | "/filter"
  | "/foto"
  | "/preview"
  | "/cetak"
  | "/selesai";

export type FlowState = {
  packageId: string | null;
  paid: boolean;
  frameId: string | null;
  /** Semua Slot Frame sudah berisi foto (foto hanya di memori, hilang saat refresh). */
  photosComplete: boolean;
  printed: boolean;
};

export type GuardResult = { to: FlowRoute } | null;

type Step = "package" | "paid" | "frame" | "photos" | "printed";

/** Tiap syarat dan langkah yang membereskannya, dalam urutan alur. */
const steps: { step: Step; route: FlowRoute; done: (s: FlowState) => boolean }[] = [
  { step: "package", route: "/paket", done: (s) => s.packageId !== null },
  { step: "paid", route: "/bayar", done: (s) => s.paid },
  { step: "frame", route: "/frame", done: (s) => s.frameId !== null },
  { step: "photos", route: "/foto", done: (s) => s.photosComplete },
  { step: "printed", route: "/cetak", done: (s) => s.printed },
];

/**
 * Syarat tiap rute. /selesai tidak butuh foto di memori: setelah cetak, refresh di layar QR
 * tidak boleh memaksa customer berfoto ulang.
 */
const needs: Record<FlowRoute, Step[]> = {
  "/": [],
  "/paket": [],
  "/bayar": ["package"],
  "/frame": ["package", "paid"],
  "/filter": ["package", "paid", "frame"],
  "/foto": ["package", "paid", "frame"],
  "/preview": ["package", "paid", "frame", "photos"],
  "/cetak": ["package", "paid", "frame", "photos"],
  "/selesai": ["package", "paid", "frame", "printed"],
};

/**
 * Rute yang dibuka tanpa pilihan sebelumnya diarahkan ke langkah pertama yang belum diisi.
 * Mengembalikan null jika rute boleh dibuka.
 */
export function guardRoute(route: FlowRoute, state: FlowState): GuardResult {
  const missing = steps.find((s) => needs[route].includes(s.step) && !s.done(state));
  return missing ? { to: missing.route } : null;
}
