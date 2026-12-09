// Foto contoh untuk demo saat kamera tidak tersedia (ARCHITECTURE §5 "Kamera dan foto contoh").
// Gambar placeholder: siluet sederhana di latar bergradasi. Butuh DOM (jalankan di browser saja).

// Latar abu-abu netral, siluet abu-abu gelap.
const BACKDROPS = [
  ["#FAFAFA", "#D4D4D4"],
  ["#F5F5F5", "#E5E5E5"],
  ["#F5F5F5", "#D4D4D4"],
  ["#FAFAFA", "#E5E5E5"],
] as const;

/** Satu foto contoh 1280×960; `variant` mengubah latar dan posisi siluet agar tiap Slot berbeda. */
export function makeSamplePhoto(variant: number): string {
  const w = 1280;
  const h = 960;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const [light, dark] = BACKDROPS[variant % BACKDROPS.length];
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.5, w * 0.75);
  bg.addColorStop(0, light);
  bg.addColorStop(1, dark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * (0.42 + 0.08 * (variant % 3));
  ctx.fillStyle = "#737373";
  // bahu
  ctx.beginPath();
  ctx.ellipse(cx, h * 1.02, w * 0.26, h * 0.36, 0, Math.PI, 0);
  ctx.fill();
  // leher + kepala
  ctx.fillRect(cx - 44, h * 0.56, 88, 90);
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.45, 118, 146, 0, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL("image/jpeg", 0.85);
}
