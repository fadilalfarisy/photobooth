// Bentuk data dummy. Saat ada backend, tipe ini menjadi kontrak respons API.

export type Package = {
  id: string;
  name: string;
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
};

export type Frame = {
  id: string;
  name: string;
  /** Path di `public/`. PNG/SVG transparan pada area slot. */
  src: string;
  /** Warna kertas frame, untuk warna placeholder Slot di layar. */
  paper: "cream" | "burgundy";
  width: number;
  height: number;
  /** Jumlah slot = jumlah foto per sesi. */
  slots: FrameSlot[];
};

export type Filter = {
  id: string;
  name: string;
  /** Nilai CSS `filter`. Dipakai di live view dan canvas agar hasil konsisten. */
  css: string;
};
