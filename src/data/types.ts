// Bentuk data dummy. Saat ada backend, tipe ini menjadi kontrak respons API.

/** Format cetak Paket: strip 2x6 in, atau kertas 4R berisi dua strip, grid 2x2, atau satu foto. */
export type PrintLayout = "strip" | "double-strip" | "grid" | "single";

export type Package = {
  id: string;
  name: string;
  layout: PrintLayout;
  /** Harga dasar dalam rupiah, sudah termasuk `includedPrints` lembar (PRD AC-02.2). */
  basePrice: number;
  includedPrints: number;
  /** Harga per lembar cetak tambahan (AC-02.3). */
  extraPrintPrice: number;
  maxPrints: number;
  /** Lama Waktu Foto dalam detik. */
  sessionDurationSec: number;
};

/** Posisi slot foto dalam piksel, relatif terhadap ukuran asli gambar frame. */
export type FrameSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Rotasi searah jarum jam dalam derajat, berporos di tengah Slot (mis. foto polaroid miring). */
  rotation?: number;
  /**
   * Indeks foto yang diulang di Slot ini, mis. strip kedua pada kertas 2x4 berisi foto yang sama.
   * Tanpa ini Slot berisi foto sesuai urutannya sendiri. Slot ulangan harus di belakang Slot asli.
   */
  photo?: number;
};

export type Frame = {
  id: string;
  name: string;
  /** Path di `public/`. PNG/SVG transparan pada area slot. */
  src: string;
  /** Warna kertas frame, untuk warna placeholder Slot di layar. */
  paper: "cream" | "burgundy";
  /** Format cetak Paket yang boleh memakai frame ini; layar Pilih Frame hanya menampilkan yang cocok. */
  layouts: PrintLayout[];
  width: number;
  height: number;
  /** Posisi foto di kertas. Jumlah foto per sesi = Slot tanpa `photo` (lihat `photoCount`). */
  slots: FrameSlot[];
};

export type Filter = {
  id: string;
  name: string;
  /** Nilai CSS `filter`. Dipakai di live view dan canvas agar hasil konsisten. */
  css: string;
};
