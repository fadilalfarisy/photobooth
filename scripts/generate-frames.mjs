// Membuat SVG frame dummy di public/frames/ dari koordinat Slot.
// Jalankan: node scripts/generate-frames.mjs  (koordinat harus sama dengan src/data/frames.ts)
import { writeFileSync } from "node:fs";

const PALETTE = {
  cream: { paper: "#F6F3E4", ink: "#4D0C12", soft: "#6E5A55", rule: "#4D0C12" },
  burgundy: { paper: "#4D0C12", ink: "#F6F3E4", soft: "#C9A9A6", rule: "#C9A9A6" },
};

const FRAMES = [
  { id: "heritage-strip", paper: "burgundy", w: 600, h: 1800, mark: "P", slots: [[48, 48, 504, 400], [48, 480, 504, 400], [48, 912, 504, 400]] },
  { id: "grand-portrait", paper: "cream", w: 1200, h: 1800, mark: "P", slots: [[96, 96, 1008, 1300]] },
  { id: "gallery-grid", paper: "cream", w: 1200, h: 1800, mark: "P", slots: [[72, 72, 516, 640], [612, 72, 516, 640], [72, 736, 516, 640], [612, 736, 516, 640]] },
  { id: "monogram", paper: "burgundy", w: 1200, h: 1800, mark: "P", slots: [[96, 96, 1008, 620], [96, 748, 1008, 620]] },
];

for (const f of FRAMES) {
  const c = PALETTE[f.paper];
  const holes = f.slots.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}Z`).join(" ");
  // Garis tipis di luar setiap Slot, seperti foto ditempel di album.
  const rules = f.slots
    .map(([x, y, w, h]) => `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="none" stroke="${c.rule}" stroke-width="2" opacity="0.6"/>`)
    .join("");
  const bottom = Math.max(...f.slots.map(([, y, , h]) => y + h));
  const cx = f.w / 2;
  const space = f.h - bottom;
  const scale = f.w / 1200;
  const markY = bottom + space * 0.42;
  const r = 64 * Math.max(scale, 0.75);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}">
  <path fill="${c.paper}" fill-rule="evenodd" d="M0 0H${f.w}V${f.h}H0Z ${holes}"/>
  ${rules}
  <circle cx="${cx}" cy="${markY}" r="${r}" fill="none" stroke="${c.ink}" stroke-width="2"/>
  <circle cx="${cx}" cy="${markY}" r="${r - 10}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>
  <text x="${cx}" y="${markY + r * 0.36}" fill="${c.ink}" font-family="Lora, Georgia, serif" font-style="italic" font-size="${r * 1.05}" text-anchor="middle">${f.mark}</text>
  <text x="${cx}" y="${markY + r + 64 * Math.max(scale, 0.75)}" fill="${c.soft}" font-family="Lora, Georgia, serif" font-size="${30 * Math.max(scale, 0.8)}" letter-spacing="${8 * scale}" text-anchor="middle">PHOTOBOOTH</text>
</svg>
`;
  writeFileSync(new URL(`../public/frames/${f.id}.svg`, import.meta.url), svg);
}
console.log(`Wrote ${FRAMES.length} frames`);
