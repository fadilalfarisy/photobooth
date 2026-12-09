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

/** Lebihan beberapa piksel di tepi Slot agar tidak ada celah antialias di bawah tepi lubang frame. */
const BLEED = 3;

/** Gambar `img` mengisi penuh `slot` (object-fit: cover), dipotong di tengah, diputar bila Slot miring. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, slot: FrameSlot) {
  const w = slot.width + BLEED * 2;
  const h = slot.height + BLEED * 2;
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.save();
  ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
  ctx.rotate(((slot.rotation ?? 0) * Math.PI) / 180);
  ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  ctx.restore();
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

  ctx.fillStyle = "#FFFFFF"; // kertas putih di bawah Slot
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const [frameImg, ...photoImgs] = await Promise.all([
    loadImage(frame.src),
    ...photos.map((p) => (p ? loadImage(p) : Promise.resolve(null))),
  ]);

  ctx.filter = filterCss;
  frame.slots.forEach((slot, i) => {
    const img = photoImgs[slot.photo ?? i];
    if (img) drawCover(ctx, img, slot);
  });
  ctx.filter = "none";

  ctx.drawImage(frameImg, 0, 0, frame.width, frame.height);
  return canvas.toDataURL(mimeType, quality);
}
