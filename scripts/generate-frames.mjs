// Membuat frame siap cetak di public/frames/ dan daftar Slot di src/data/frames.generated.json.
// Jalankan: npm run frames  (= node scripts/generate-frames.mjs)
//
// Skrip ini satu-satunya sumber koordinat Slot: src/data/frames.ts membaca JSON hasilnya,
// jadi lubang di SVG dan posisi foto di canvas selalu sama. Slot boleh miring (`rotation`, derajat,
// berporos di tengah Slot).
//
// Ukuran kertas foto 300 dpi: 4R (4×6 in) = 1200×1800 px, strip 2×6 in = 600×1800 px.
// Font Onest (SIL OFL) disematkan sebagai data URI, karena SVG yang dimuat lewat
// <img>/canvas tidak bisa memakai font dari halaman.
//
// Lapisan setiap SVG:
//   1. `base`  — kertas dan hiasan. Dilubangi oleh mask di setiap Slot.
//   2. foto    — digambar aplikasi di bawah SVG, terlihat lewat lubang.
//   3. `over`  — hiasan yang memang boleh menimpa tepi foto (opsional).
//
// Desain frame lama (polaroid, perangko, amplop, dll.) dihapus; lihat riwayat git untuk versi itu.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const BRAND = "Photobooth";

const C = {
  cream: "#F6F3E4",
  bordeaux: "#4D0C12",
};

// ---------- Font ----------
const font = (file) => readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString("base64");
const DEFS = `
<style>@font-face{font-family:"Onest";font-style:normal;font-weight:400 700;src:url(data:font/woff2;base64,${font("onest-latin.woff2")}) format("woff2")}</style>`;

// ---------- Helper gambar ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n) => Math.round(n * 10) / 10;

/** Teks Onest tebal, rata tengah. */
const text = (x, y, str, { size = 32, fill = C.cream } = {}) =>
  `<text x="${x}" y="${y}" font-family="Onest, sans-serif" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle">${esc(str)}</text>`;

// ---------- Rakit SVG ----------
function buildSvg(f, { base, over = "" }) {
  const holes = f.slots
    .map((s) => {
      const t = s.rotation ? ` transform="rotate(${s.rotation} ${r1(s.x + s.width / 2)} ${r1(s.y + s.height / 2)})"` : "";
      return `<rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" fill="#000"${t}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f.width}" height="${f.height}" viewBox="0 0 ${f.width} ${f.height}">
<title>${esc(f.name)} — ${esc(BRAND)}</title>
<defs>${DEFS}
<mask id="slots" maskUnits="userSpaceOnUse" x="0" y="0" width="${f.width}" height="${f.height}">
  <rect width="${f.width}" height="${f.height}" fill="#fff"/>${holes}
</mask>
</defs>
<g mask="url(#slots)">
${base}
</g>
${over}
</svg>
`;
}

// ---------- Desain frame ----------
// Setiap fungsi mengembalikan { slots, base, over }.

// PLACEHOLDER: frame polos untuk uji tiap Paket. Kertas maroon (bordeaux) rata, huruf cream besar di bawah
// (A, B, C, ...) sebagai pembeda antarframe. Slot berakhir di y = 1450; sisa 350 px untuk huruf.
const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** 4 Slot tegak satu kolom selebar strip 2×6 in, mulai dari `x`. */
const stripSlots = (x) => [0, 1, 2, 3].map((i) => ({ x: x + 50, y: 50 + i * 370, width: 500, height: 340 }));

/** Slot dan ukuran kertas per format cetak Paket (sama dengan gambar di src/components/print-layout-glyph.tsx). */
const PLAIN = {
  // Strip 2×6 in, 4 foto.
  strip: { name: "Strip", width: 600, slots: stripSlots(0), letters: [300] },
  // Kertas 4R berisi dua strip identik (dipotong di tengah): strip kanan mengulang foto strip kiri.
  "double-strip": {
    name: "2x4",
    width: 1200,
    slots: [...stripSlots(0), ...stripSlots(600).map((s, i) => ({ ...s, photo: i }))],
    letters: [300, 900],
  },
  // Kertas 4R, 4 foto 2×2.
  grid: {
    name: "Grid",
    width: 1200,
    slots: [50, 775].flatMap((y) => [50, 625].map((x) => ({ x, y, width: 525, height: 675 }))),
    letters: [600],
  },
  // Kertas 4R, 1 foto besar.
  single: { name: "Single", width: 1200, slots: [{ x: 50, y: 50, width: 1100, height: 1400 }], letters: [600] },
};

function plainFrame(layout, letter) {
  const { width, slots, letters } = PLAIN[layout];
  const base = [
    `<rect width="${width}" height="1800" fill="${C.bordeaux}"/>`,
    ...letters.map((x) => text(x, 1715, letter, { size: 180 })),
  ].join("\n");
  return { slots, base };
}

// `layouts`: format cetak Paket yang boleh memakai frame ini (lihat PrintLayout di src/data/types.ts).
const FRAMES = Object.entries(PLAIN).flatMap(([layout, { name, width }]) =>
  LETTERS.map((letter) => ({
    id: `${layout}-${letter.toLowerCase()}`,
    name: `${name} ${letter}`,
    paper: "cream",
    width,
    height: 1800,
    layouts: [layout],
    design: () => plainFrame(layout, letter),
  })),
);

const outDir = new URL("../public/frames/", import.meta.url);
mkdirSync(outDir, { recursive: true });
const manifest = [];
for (const f of FRAMES) {
  const { slots, base, over } = f.design();
  for (const s of slots) {
    if (s.x < 0 || s.y < 0 || s.x + s.width > f.width || s.y + s.height > f.height) {
      throw new Error(`${f.id}: Slot di luar kertas`);
    }
  }
  const svg = buildSvg({ ...f, slots }, { base, over });
  const file = `${f.id}.svg`;
  writeFileSync(new URL(file, outDir), svg);
  manifest.push({
    id: f.id,
    name: f.name,
    src: `/frames/${file}`,
    paper: f.paper,
    layouts: f.layouts,
    width: f.width,
    height: f.height,
    slots,
  });
}
writeFileSync(new URL("../src/data/frames.generated.json", import.meta.url), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${FRAMES.length} frames: ${FRAMES.map((f) => f.id).join(", ")}`);
