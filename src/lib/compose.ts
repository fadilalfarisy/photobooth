// Menggabungkan foto + filter + frame menjadi satu gambar lewat Canvas.
// Tidak bergantung pada React, tetapi butuh DOM (jalankan hanya di browser).
import type { Frame, FrameSlot } from "@/data";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
    img.src = src;
  });
}

/** Gambar `img` mengisi penuh `slot` (object-fit: cover), dipotong di tengah. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, slot: FrameSlot) {
  const scale = Math.max(slot.width / img.width, slot.height / img.height);
  const sw = slot.width / scale;
  const sh = slot.height / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.width, slot.height);
}

export type ComposeInput = {
  frame: Frame;
  /** Data URL per slot, urut sesuai `frame.slots`. Slot `null` dibiarkan kosong. */
  photos: (string | null)[];
  /** Nilai CSS `filter`, sama dengan yang dipakai di live view. */
  filterCss: string;
  mimeType?: "image/jpeg" | "image/png";
  quality?: number;
};

export async function composePhotos({
  frame,
  photos,
  filterCss,
  mimeType = "image/jpeg",
  quality = 0.92,
}: ComposeInput): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = frame.width;
  canvas.height = frame.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak tersedia");

  ctx.fillStyle = "#F6F3E4"; // cream: kertas di bawah Slot
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const [frameImg, ...photoImgs] = await Promise.all([
    loadImage(frame.src),
    ...photos.map((p) => (p ? loadImage(p) : Promise.resolve(null))),
  ]);

  ctx.filter = filterCss;
  frame.slots.forEach((slot, i) => {
    const img = photoImgs[i];
    if (img) drawCover(ctx, img, slot);
  });
  ctx.filter = "none";

  ctx.drawImage(frameImg, 0, 0, frame.width, frame.height);
  return canvas.toDataURL(mimeType, quality);
}
