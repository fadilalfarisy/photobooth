/** Pilihan sesi yang dipersist ke sessionStorage (kecil, aman setelah refresh). ADR-0002. */
export type SessionChoices = {
  packageId: string | null;
  /** Total Cetakan, sama dengan Cetakan bawaan Paket. */
  printCount: number;
  /** Pembayaran simulasi (QRIS) sudah berhasil. */
  paid: boolean;
  frameId: string | null;
  /** Dipilih di layar Edit, setelah semua foto diambil. */
  filterId: string;
  /** Epoch ms saat Waktu Foto mulai (masuk /foto). null = belum mulai. */
  photoStartedAt: number | null;
  /** Cetak simulasi sudah selesai. */
  printed: boolean;
};

export const initialChoices: SessionChoices = {
  packageId: null,
  printCount: 2,
  paid: false,
  frameId: null,
  filterId: "normal",
  photoStartedAt: null,
  printed: false,
};
