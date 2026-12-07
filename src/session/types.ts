/** Pilihan sesi yang dipersist ke sessionStorage (kecil, aman setelah refresh). ADR-0002. */
export type PaymentMethod = "qris" | "transfer";

export type SessionChoices = {
  packageId: string | null;
  /** Total Cetakan, termasuk 2 lembar dari Paket. */
  printCount: number;
  paymentMethod: PaymentMethod;
  /** Pembayaran simulasi sudah berhasil. */
  paid: boolean;
  frameId: string | null;
  filterId: string;
  /** Epoch ms saat Waktu Foto mulai (masuk /foto). null = belum mulai. */
  photoStartedAt: number | null;
  /** Cetak simulasi sudah selesai. */
  printed: boolean;
};

export const initialChoices: SessionChoices = {
  packageId: null,
  printCount: 2,
  paymentMethod: "qris",
  paid: false,
  frameId: null,
  filterId: "normal",
  photoStartedAt: null,
  printed: false,
};
