// Membuat 6 frame siap cetak di public/frames/ dan daftar Slot di src/data/frames.generated.json.
// Jalankan: npm run frames  (= node scripts/generate-frames.mjs)
//
// Skrip ini satu-satunya sumber koordinat Slot: src/data/frames.ts membaca JSON hasilnya,
// jadi lubang di SVG dan posisi foto di canvas selalu sama. Slot boleh miring (`rotation`, derajat,
// berporos di tengah Slot) untuk foto polaroid dan perangko.
//
// Ukuran kertas foto 300 dpi: 4R (4×6 in) = 1200×1800 px, strip 2×6 in = 600×1800 px.
// Font Lora dan Onest (SIL OFL) disematkan sebagai data URI, karena SVG yang dimuat lewat
// <img>/canvas tidak bisa memakai font dari halaman. Palet hanya dari docs/design.md §2.
//
// Lapisan setiap SVG:
//   1. `base`  — kertas, tekstur, polaroid, perangko, amplop. Dilubangi oleh mask di setiap Slot.
//   2. foto    — digambar aplikasi di bawah SVG, terlihat lewat lubang.
//   3. `over`  — cap pos dan sudut foto yang memang boleh menimpa tepi foto.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Ganti per acara (PRD: "Desain frame ... dapat diatur dengan mudah untuk setiap acara").
const EVENT = {
  brand: "Photobooth",
  name: "Malam Apresiasi Kampus",
  date: "12 · 12 · 2026",
  postmarkDate: "12 DES",
  year: "2026",
  roman: "MMXXVI",
};

const C = {
  cream: "#F6F3E4",
  burgundy: "#4D0C12",
  wine: "#30050E",
  espresso: "#1E100F",
  linen: "#EDE6D3",
  mocha: "#6E5A55",
  line: "#D8CCBA",
  rose: "#C9A9A6",
};

// ---------- Font ----------
const font = (file) => readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString("base64");
const FONT_CSS = `
@font-face{font-family:"Lora";font-style:normal;font-weight:400 700;src:url(data:font/woff2;base64,${font("lora-latin.woff2")}) format("woff2")}
@font-face{font-family:"Lora";font-style:italic;font-weight:400 700;src:url(data:font/woff2;base64,${font("lora-italic-latin.woff2")}) format("woff2")}
@font-face{font-family:"Onest";font-style:normal;font-weight:400 700;src:url(data:font/woff2;base64,${font("onest-latin.woff2")}) format("woff2")}`;

// ---------- Filter & pola bersama ----------
// Warna tinta tekstur dalam 0–1: mocha di kertas terang, rose di kertas gelap.
const MOCHA = "0.43 0.35 0.33";
const ROSE = "0.79 0.66 0.65";
const tint = (rgb, a, b = 0) => {
  const [r, g, bl] = rgb.split(" ");
  return `0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${bl} 0 0 0 ${a} ${b}`;
};

const DEFS = `
<style>${FONT_CSS}</style>
<!-- Kertas: butiran halus + belang lebar seperti kertas katun tua. Dipakai di atas bidang hitam berbentuk kertas. -->
<filter id="paper-light" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="3" result="fine"/>
  <feColorMatrix in="fine" type="matrix" values="${tint(MOCHA, 0.16)}" result="grain"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="4" seed="11" result="wide"/>
  <feColorMatrix in="wide" type="matrix" values="${tint(MOCHA, 0.42, -0.19)}" result="mottle"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.003 0.18" numOctaves="2" seed="5" result="fib"/>
  <feColorMatrix in="fib" type="matrix" values="${tint(MOCHA, 0.12, -0.055)}" result="fibre"/>
  <feMerge><feMergeNode in="mottle"/><feMergeNode in="fibre"/><feMergeNode in="grain"/></feMerge>
  <feComposite operator="in" in2="SourceGraphic"/>
</filter>
<filter id="paper-dark" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" result="fine"/>
  <feColorMatrix in="fine" type="matrix" values="${tint(ROSE, 0.12)}" result="grain"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.005 0.008" numOctaves="4" seed="21" result="wide"/>
  <feColorMatrix in="wide" type="matrix" values="${tint("0.19 0.02 0.05", 1.1, -0.42)}" result="mottle"/>
  <feMerge><feMergeNode in="mottle"/><feMergeNode in="grain"/></feMerge>
  <feComposite operator="in" in2="SourceGraphic"/>
</filter>
<!-- Kartu polaroid & perangko: butiran lebih tipis. -->
<filter id="card" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="8" result="fine"/>
  <feColorMatrix in="fine" type="matrix" values="${tint(MOCHA, 0.1)}" result="grain"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="2" result="wide"/>
  <feColorMatrix in="wide" type="matrix" values="${tint(MOCHA, 0.24, -0.11)}" result="mottle"/>
  <feMerge><feMergeNode in="mottle"/><feMergeNode in="grain"/></feMerge>
  <feComposite operator="in" in2="SourceGraphic"/>
</filter>
<!-- Bayangan lembut seperti kertas di atas meja (design.md §4). -->
<filter id="shadow" x="-10%" y="-10%" width="120%" height="125%" color-interpolation-filters="sRGB">
  <feDropShadow dx="0" dy="7" stdDeviation="9" flood-color="${C.espresso}" flood-opacity="0.32"/>
</filter>
<filter id="shadow-soft" x="-10%" y="-10%" width="120%" height="125%" color-interpolation-filters="sRGB">
  <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${C.espresso}" flood-opacity="0.3"/>
</filter>
<!-- Tinta cap: tepi sedikit bergerigi dan tinta tidak rata. -->
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="6" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="9" result="m"/>
  <feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 -0.55" result="patch"/>
  <feComposite in="d" in2="patch" operator="in"/>
</filter>
<!-- Kertas "laid": garis tipis rapat dan garis rantai, seperti kertas surat mewah. -->
<pattern id="laid" width="1200" height="7" patternUnits="userSpaceOnUse">
  <rect width="1200" height="1.2" fill="${C.mocha}" opacity="0.07"/>
</pattern>
<pattern id="chain" width="118" height="10" patternUnits="userSpaceOnUse">
  <rect x="58" width="1.6" height="10" fill="${C.mocha}" opacity="0.07"/>
</pattern>
<!-- Arsir halus untuk bingkai perangko bergrafir. -->
<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="1.4" height="5" fill="${C.burgundy}" opacity="0.55"/>
</pattern>
<!-- Pelapis amplop: kisi belah ketupat. -->
<pattern id="lattice" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="44" height="44" fill="${C.burgundy}"/>
  <path d="M0 0H44M0 0V44" stroke="${C.rose}" stroke-width="1.2" opacity="0.55"/>
  <rect x="19" y="19" width="6" height="6" fill="${C.rose}" opacity="0.6"/>
</pattern>
<radialGradient id="vignette-light" cx="50%" cy="50%" r="72%">
  <stop offset="55%" stop-color="${C.mocha}" stop-opacity="0"/>
  <stop offset="100%" stop-color="${C.mocha}" stop-opacity="0.16"/>
</radialGradient>
<radialGradient id="vignette-dark" cx="50%" cy="45%" r="75%">
  <stop offset="45%" stop-color="${C.espresso}" stop-opacity="0"/>
  <stop offset="100%" stop-color="${C.espresso}" stop-opacity="0.55"/>
</radialGradient>
<radialGradient id="wax" cx="38%" cy="32%" r="75%">
  <stop offset="0%" stop-color="#7A2A30"/>
  <stop offset="45%" stop-color="${C.burgundy}"/>
  <stop offset="100%" stop-color="${C.wine}"/>
</radialGradient>
<linearGradient id="flap-shade" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="${C.espresso}" stop-opacity="0.12"/>
  <stop offset="100%" stop-color="${C.espresso}" stop-opacity="0"/>
</linearGradient>`;

// ---------- Helper gambar ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n) => Math.round(n * 10) / 10;
const rad = (deg) => (deg * Math.PI) / 180;

/** Putar titik (px, py) sebesar `deg` mengelilingi (cx, cy). */
function rotate(px, py, cx, cy, deg) {
  const a = rad(deg);
  const dx = px - cx;
  const dy = py - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Teks. `kind`: serif (Lora), italic (Lora italic), label (Onest uppercase berjarak). */
function text(x, y, str, { kind = "serif", size = 32, weight, fill = C.burgundy, anchor = "middle", ls = 0, opacity } = {}) {
  const fam = kind === "label" ? "Onest, sans-serif" : "Lora, Georgia, serif";
  const style = kind === "italic" ? ` font-style="italic"` : "";
  const w = weight ?? (kind === "label" ? 600 : kind === "italic" ? 400 : 600);
  const op = opacity != null ? ` opacity="${opacity}"` : "";
  const content = kind === "label" ? String(str).toUpperCase() : str;
  return `<text x="${r1(x)}" y="${r1(y)}" font-family="${fam}"${style} font-weight="${w}" font-size="${r1(size)}" letter-spacing="${ls}" fill="${fill}" text-anchor="${anchor}"${op}>${esc(content)}</text>`;
}

const rect = (x, y, w, h, stroke, sw = 2, op = 1) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="none" stroke="${stroke}" stroke-width="${sw}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const fillRect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}"${extra}/>`;
const line = (x1, y1, x2, y2, stroke, sw = 2, op = 1) =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${sw}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const diamond = (cx, cy, s, fill) =>
  `<path d="M${r1(cx)} ${r1(cy - s)}L${r1(cx + s)} ${r1(cy)}L${r1(cx)} ${r1(cy + s)}L${r1(cx - s)} ${r1(cy)}Z" fill="${fill}"/>`;

/** Ornamen `—◆—` (design.md §4). */
const rule = (cx, cy, half, color, s = 7) =>
  line(cx - half, cy, cx - s * 2.4, cy, color, 1.5) + diamond(cx, cy, s, color) + line(cx + s * 2.4, cy, cx + half, cy, color, 1.5);

/** Bingkai garis ganda, seperti kertas surat bergrafir. */
const doubleRule = (x, y, w, h, color, gap = 10, outer = 2.5, inner = 1) =>
  rect(x, y, w, h, color, outer) + rect(x + gap, y + gap, w - gap * 2, h - gap * 2, color, inner);

/** Lembar kertas utuh bertekstur: warna dasar, tekstur, (opsional) garis laid, vinyet. */
function paperSheet(W, H, { dark = false, laid = false } = {}) {
  return [
    fillRect(0, 0, W, H, dark ? C.burgundy : C.cream),
    laid ? fillRect(0, 0, W, H, "url(#laid)") + fillRect(0, 0, W, H, "url(#chain)") : "",
    fillRect(0, 0, W, H, "#000", ` filter="url(#${dark ? "paper-dark" : "paper-light"})"`),
    fillRect(0, 0, W, H, `url(#vignette-${dark ? "dark" : "light"})`),
  ].join("\n");
}

/** Monogram bergaris ganda (cap emboss). */
function seal(cx, cy, r, color, letter = EVENT.brand[0]) {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="2"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="none" stroke="${color}" stroke-width="1" opacity="0.7"/>` +
    text(cx, cy + r * 0.36, letter, { kind: "italic", size: r * 1.05, fill: color, weight: 500 })
  );
}

/** Segel lilin: tepi tak beraturan, kilap, cincin timbul, monogram. */
function waxSeal(cx, cy, r, seedOffset = 0) {
  const pts = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.07 * Math.sin(5 * a + 1 + seedOffset) + 0.045 * Math.sin(9 * a + 2.3 + seedOffset) + 0.03 * Math.sin(14 * a + seedOffset);
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  // kurva halus melalui titik tengah antarsudut
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map(r1).join(" ")}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += `Q${r1(p[0])} ${r1(p[1])} ${r1(m[0])} ${r1(m[1])}`;
  }
  const ri = r * 0.68;
  return `<g filter="url(#shadow-soft)">
  <path d="${d}" fill="url(#wax)"/>
  <circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(ri + 6)}" fill="none" stroke="${C.wine}" stroke-width="5" opacity="0.7"/>
  <circle cx="${r1(cx - 1.5)}" cy="${r1(cy - 1.5)}" r="${r1(ri + 6)}" fill="none" stroke="${C.rose}" stroke-width="1.2" opacity="0.45"/>
  <circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(ri)}" fill="none" stroke="${C.rose}" stroke-width="1" opacity="0.3"/>
  ${text(cx - 1.5, cy + ri * 0.42 - 1.5, EVENT.brand[0], { kind: "italic", size: ri * 1.3, fill: C.rose, weight: 500, opacity: 0.4 })}
  ${text(cx, cy + ri * 0.42, EVENT.brand[0], { kind: "italic", size: ri * 1.3, fill: C.wine, weight: 500 })}
  <ellipse cx="${r1(cx - r * 0.35)}" cy="${r1(cy - r * 0.42)}" rx="${r1(r * 0.28)}" ry="${r1(r * 0.12)}" transform="rotate(-35 ${r1(cx - r * 0.35)} ${r1(cy - r * 0.42)})" fill="${C.cream}" opacity="0.12"/>
</g>`;
}

/**
 * Foto polaroid: kartu cream bertekstur dengan bayangan; foto di dalamnya menjadi Slot miring.
 * (cx, cy) = tengah kartu. `bottom` = tepi bawah lebar khas polaroid untuk keterangan.
 */
function polaroid({ cx, cy, pw, ph, side = 24, top = 24, bottom = 88, rot = 0, caption, captionSize = 26, captionFill = C.mocha }) {
  const W = pw + side * 2;
  const H = top + ph + bottom;
  const x = cx - W / 2;
  const y = cy - H / 2;
  const [scx, scy] = rotate(cx, y + top + ph / 2, cx, cy, rot);
  const slot = { x: r1(scx - pw / 2), y: r1(scy - ph / 2), width: pw, height: ph, rotation: rot };
  const art = `<g transform="rotate(${rot} ${r1(cx)} ${r1(cy)})">
  <g filter="url(#shadow)">${fillRect(x, y, W, H, C.cream)}</g>
  ${fillRect(x, y, W, H, "#000", ` filter="url(#card)"`)}
  ${rect(x + side - 1, y + top - 1, pw + 2, ph + 2, C.espresso, 2, 0.25)}
  ${caption ? text(cx, y + top + ph + bottom / 2 + captionSize * 0.35, caption, { kind: "italic", size: captionSize, fill: captionFill }) : ""}
</g>`;
  return { slot, art };
}

let maskSeq = 0;
/**
 * Perangko bergerigi. Jika `photo` diisi, jendela perangko menjadi Slot; jika tidak, berisi
 * ilustrasi kamera bergrafir. (cx, cy) = tengah perangko.
 */
function stamp({ cx, cy, w, h, rot = 0, photo = true, label = "Pos Kenangan", value = EVENT.year, scale = 1 }) {
  const id = `perf-${++maskSeq}`;
  const x = cx - w / 2;
  const y = cy - h / 2;
  const pr = 7.5 * scale; // jari-jari lubang gerigi
  const step = 25 * scale;
  const holes = [];
  const nx = Math.round(w / step);
  const ny = Math.round(h / step);
  for (let i = 0; i <= nx; i++) {
    const px = x + (w * i) / nx;
    holes.push([px, y], [px, y + h]);
  }
  for (let j = 1; j < ny; j++) {
    const py = y + (h * j) / ny;
    holes.push([x, py], [x + w, py]);
  }
  const border = 16 * scale;
  const band = 92 * scale; // pita bawah untuk teks
  const win = { x: x + border + 16 * scale, y: y + border + 16 * scale, w: w - (border + 16 * scale) * 2, h: h - border - 16 * scale - band - border };
  const [scx, scy] = rotate(win.x + win.w / 2, win.y + win.h / 2, cx, cy, rot);
  const slot = photo ? { x: r1(scx - win.w / 2), y: r1(scy - win.h / 2), width: r1(win.w), height: r1(win.h), rotation: rot } : null;

  const bandTop = win.y + win.h + 12 * scale;
  const bandH = y + h - border - bandTop;
  const illustration = photo
    ? ""
    : (() => {
        // ilustrasi kamera antik, garis bergrafir
        const ix = win.x + win.w / 2;
        const iy = win.y + win.h / 2;
        const s = win.w / 100;
        return `${fillRect(win.x, win.y, win.w, win.h, C.linen)}
  ${fillRect(win.x, win.y, win.w, win.h, "url(#hatch)", ` opacity="0.35"`)}
  <g fill="none" stroke="${C.burgundy}" stroke-width="${r1(2 * scale)}" stroke-linejoin="round">
    <rect x="${r1(ix - 34 * s)}" y="${r1(iy - 18 * s)}" width="${r1(68 * s)}" height="${r1(44 * s)}" rx="${r1(4 * s)}" fill="${C.linen}"/>
    <path d="M${r1(ix - 12 * s)} ${r1(iy - 18 * s)}l${r1(5 * s)} ${r1(-9 * s)}h${r1(14 * s)}l${r1(5 * s)} ${r1(9 * s)}" fill="${C.linen}"/>
    <circle cx="${r1(ix)}" cy="${r1(iy + 4 * s)}" r="${r1(15 * s)}" fill="${C.linen}"/>
    <circle cx="${r1(ix)}" cy="${r1(iy + 4 * s)}" r="${r1(9 * s)}"/>
    <circle cx="${r1(ix)}" cy="${r1(iy + 4 * s)}" r="${r1(3 * s)}" fill="${C.burgundy}"/>
    <rect x="${r1(ix + 20 * s)}" y="${r1(iy - 12 * s)}" width="${r1(8 * s)}" height="${r1(5 * s)}"/>
  </g>`;
      })();

  const art = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${r1(x - 20)}" y="${r1(y - 20)}" width="${r1(w + 40)}" height="${r1(h + 40)}">
  ${fillRect(x - 20, y - 20, w + 40, h + 40, "#fff")}
  ${holes.map(([hx, hy]) => `<circle cx="${r1(hx)}" cy="${r1(hy)}" r="${r1(pr)}" fill="#000"/>`).join("")}
</mask>
<g transform="rotate(${rot} ${r1(cx)} ${r1(cy)})">
  <g filter="url(#shadow-soft)"><g mask="url(#${id})">
    ${fillRect(x, y, w, h, C.cream)}
    ${fillRect(x, y, w, h, "#000", ` filter="url(#card)"`)}
    ${fillRect(x + border, y + border, w - border * 2, h - border * 2, "url(#hatch)", ` opacity="0.55"`)}
    ${rect(x + border, y + border, w - border * 2, h - border * 2, C.burgundy, 1.5 * scale)}
    ${fillRect(win.x - 6 * scale, win.y - 6 * scale, win.w + 12 * scale, win.h + 12 * scale, C.cream)}
    ${rect(win.x - 6 * scale, win.y - 6 * scale, win.w + 12 * scale, win.h + 12 * scale, C.burgundy, 1.2 * scale)}
    ${fillRect(x + border + 10 * scale, bandTop, w - (border + 10 * scale) * 2, bandH - 10 * scale, C.cream)}
  </g></g>
  ${illustration}
  ${text(x + border + 18 * scale, bandTop + bandH * 0.62, label, { kind: "label", size: 15 * scale, ls: 3 * scale, fill: C.burgundy, anchor: "start" })}
  ${text(x + w - border - 18 * scale, bandTop + bandH * 0.68, value, { kind: "serif", size: 38 * scale, fill: C.burgundy, anchor: "end", weight: 700 })}
</g>`;
  return { slot, art };
}

let pmSeq = 0;
/** Cap pos: dua lingkaran, teks melingkar, tanggal di tengah, garis gelombang pembatal. */
function postmark({ cx, cy, r = 90, rot = 0, top = `${EVENT.brand} · Pos Kenangan`, bottom = EVENT.name, mid = EVENT.postmarkDate, sub = EVENT.year, waves = 1, waveLen = 300, color = C.burgundy, opacity = 0.72 }) {
  const id = `pm-${++pmSeq}`;
  const rt = r - 30;
  const rb = r - 16;
  const fs = r * 0.15;
  const wavePaths = [];
  if (waves) {
    const startX = waves > 0 ? cx + r + 14 : cx - r - 14;
    for (let k = -2; k <= 2; k++) {
      const yy = cy + k * 16;
      let d = `M${r1(startX)} ${r1(yy)}`;
      const n = Math.round(waveLen / 20);
      for (let i = 1; i <= n; i++) {
        const xx = startX + waves * i * 20;
        const cyy = yy + (i % 2 ? -9 : 9);
        d += `Q${r1(xx - waves * 10)} ${r1(cyy)} ${r1(xx)} ${r1(yy)}`;
      }
      wavePaths.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="3.2"/>`);
    }
  }
  return `<g transform="rotate(${rot} ${r1(cx)} ${r1(cy)})" opacity="${opacity}" filter="url(#ink)">
  <path id="${id}-t" d="M${r1(cx - rt)} ${r1(cy)}A${rt} ${rt} 0 0 1 ${r1(cx + rt)} ${r1(cy)}" fill="none"/>
  <path id="${id}-b" d="M${r1(cx - rb)} ${r1(cy)}A${rb} ${rb} 0 0 0 ${r1(cx + rb)} ${r1(cy)}" fill="none"/>
  <circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="none" stroke="${color}" stroke-width="4"/>
  <circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r - 9}" fill="none" stroke="${color}" stroke-width="1.6"/>
  <text font-family="Onest, sans-serif" font-weight="700" font-size="${r1(fs)}" letter-spacing="${r1(fs * 0.18)}" fill="${color}"><textPath href="#${id}-t" startOffset="50%" text-anchor="middle">${esc(top.toUpperCase())}</textPath></text>
  <text font-family="Onest, sans-serif" font-weight="700" font-size="${r1(fs * 0.9)}" letter-spacing="${r1(fs * 0.12)}" fill="${color}"><textPath href="#${id}-b" startOffset="50%" text-anchor="middle">${esc(bottom.toUpperCase())}</textPath></text>
  ${line(cx - r * 0.58, cy - r * 0.2, cx + r * 0.58, cy - r * 0.2, color, 1.6)}
  ${line(cx - r * 0.58, cy + r * 0.3, cx + r * 0.58, cy + r * 0.3, color, 1.6)}
  ${text(cx, cy + r * 0.13, mid, { kind: "label", size: r * 0.25, fill: color, weight: 700, ls: 1 })}
  ${text(cx, cy + r * 0.56, sub, { kind: "label", size: r * 0.17, fill: color, weight: 700, ls: 2 })}
  ${wavePaths.join("\n")}
</g>`;
}

/** Sudut foto album (menimpa tepi foto, jadi digambar di lapisan `over`). */
function photoCorners({ x, y, width: w, height: h }, color, s = 54) {
  const o = 6;
  const tri = (pts) => `<path d="M${pts.map((p) => p.map(r1).join(" ")).join("L")}Z" fill="${color}"/>`;
  return `<g filter="url(#shadow-soft)">${[
    tri([[x - o, y - o], [x + s, y - o], [x - o, y + s]]),
    tri([[x + w + o, y - o], [x + w - s, y - o], [x + w + o, y + s]]),
    tri([[x - o, y + h + o], [x + s, y + h + o], [x - o, y + h - s]]),
    tri([[x + w + o, y + h + o], [x + w - s, y + h + o], [x + w + o, y + h - s]]),
  ].join("")}</g>`;
}

// ---------- Rakit SVG ----------
function buildSvg(f, { base, over = "" }) {
  const holes = f.slots
    .map((s) => {
      const t = s.rotation ? ` transform="rotate(${s.rotation} ${r1(s.x + s.width / 2)} ${r1(s.y + s.height / 2)})"` : "";
      return `<rect x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" fill="#000"${t}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f.width}" height="${f.height}" viewBox="0 0 ${f.width} ${f.height}">
<title>${esc(f.name)} — ${esc(EVENT.brand)}</title>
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

/** 3 polaroid bertumpuk di kertas burgundy bertekstur kulit, segel lilin di bawah. Strip 2×6 in. */
function heritageStrip() {
  const W = 600;
  const H = 1800;
  const cards = [
    polaroid({ cx: 300, cy: 352, pw: 440, ph: 330, side: 24, top: 24, bottom: 62, rot: -2.2, caption: "i.", captionSize: 26 }),
    polaroid({ cx: 300, cy: 795, pw: 440, ph: 330, side: 24, top: 24, bottom: 62, rot: 1.8, caption: "ii.", captionSize: 26 }),
    polaroid({ cx: 300, cy: 1238, pw: 440, ph: 330, side: 24, top: 24, bottom: 62, rot: -1.4, caption: "iii.", captionSize: 26 }),
  ];
  const base = [
    paperSheet(W, H, { dark: true }),
    doubleRule(20, 20, W - 40, H - 40, C.rose, 8, 1.6, 0.8),
    text(W / 2, 82, "Est. " + EVENT.roman, { kind: "label", size: 16, ls: 6, fill: C.rose }),
    rule(W / 2, 114, 110, C.rose, 5),
    ...cards.map((c) => c.art),
    waxSeal(W / 2, 1560, 54),
    text(W / 2, 1688, EVENT.brand, { kind: "serif", size: 54, fill: C.cream }),
    text(W / 2, 1734, `${EVENT.name}`, { kind: "italic", size: 22, fill: C.rose }),
    text(W / 2, 1766, EVENT.date, { kind: "label", size: 14, ls: 5, fill: C.rose }),
  ].join("\n");
  return { slots: cards.map((c) => c.slot), base };
}

/** 1 polaroid besar di kertas surat laid, perangko kamera dan cap pos di pojok. */
function grandPortrait() {
  const W = 1200;
  const H = 1800;
  const card = polaroid({ cx: 600, cy: 850, pw: 880, ph: 880, side: 40, top: 40, bottom: 200, rot: -1.5 });
  // keterangan ditulis di tepi bawah polaroid (ikut miring)
  const capY = 850 + 560 - 100;
  const caption = `<g transform="rotate(-1.5 600 850)">
  ${text(600, capY, EVENT.name, { kind: "italic", size: 46, fill: C.espresso })}
  ${text(600, capY + 52, EVENT.date, { kind: "label", size: 18, ls: 6, fill: C.mocha })}
</g>`;
  const deco = stamp({ cx: 1030, cy: 168, w: 150, h: 186, rot: 6, photo: false, scale: 0.62, label: "Pos", value: EVENT.year });
  const base = [
    paperSheet(W, H, { laid: true }),
    doubleRule(40, 40, W - 80, H - 80, C.burgundy, 10, 2.5, 1),
    text(110, 164, "Untuk dikenang,", { kind: "italic", size: 38, fill: C.burgundy, anchor: "start" }),
    text(112, 206, "Potret  ·  No. 01", { kind: "label", size: 16, ls: 6, fill: C.mocha, anchor: "start" }),
    card.art,
    caption,
    deco.art,
    rule(W / 2, 1536, 200, C.burgundy, 7),
    text(W / 2, 1626, EVENT.brand, { kind: "serif", size: 56, fill: C.burgundy }),
    text(W / 2, 1676, "Studio Potret  ·  Est. " + EVENT.roman, { kind: "label", size: 16, ls: 6, fill: C.mocha }),
  ].join("\n");
  const over = postmark({ cx: 880, cy: 168, r: 74, rot: -10, waves: -1, waveLen: 300 });
  return { slots: [card.slot], base, over };
}

/** 2 polaroid terselip di amplop terbuka berpelapis, disegel lilin. */
function amplop() {
  const W = 1200;
  const H = 1800;
  const ex0 = 110;
  const ex1 = 1090;
  const ey0 = 840;
  const ey1 = 1560;
  const cards = [
    polaroid({ cx: 352, cy: 590, pw: 420, ph: 480, side: 24, top: 24, bottom: 96, rot: -6 }),
    polaroid({ cx: 852, cy: 580, pw: 420, ph: 480, side: 24, top: 24, bottom: 96, rot: 5 }),
  ];
  const flap = `M${ex0} ${ey0}L600 420L${ex1} ${ey0}Z`;
  const liner = `M${ex0 + 34} ${ey0}L600 ${420 + 40}L${ex1 - 34} ${ey0}Z`;
  const pocket = `<g filter="url(#shadow)">${fillRect(ex0, ey0, ex1 - ex0, ey1 - ey0, C.cream)}</g>
  ${fillRect(ex0, ey0, ex1 - ex0, ey1 - ey0, "#000", ` filter="url(#card)"`)}
  <path d="M${ex0} ${ey0}L560 1196Q600 1222 640 1196L${ex1} ${ey0}" fill="none" stroke="${C.line}" stroke-width="2"/>
  <path d="M${ex0} ${ey1}L548 1168Q600 1136 652 1168L${ex1} ${ey1}Z" fill="${C.cream}"/>
  <path d="M${ex0} ${ey1}L548 1168Q600 1136 652 1168L${ex1} ${ey1}Z" fill="#000" filter="url(#card)"/>
  <path d="M${ex0} ${ey1}L548 1168Q600 1136 652 1168L${ex1} ${ey1}" fill="none" stroke="${C.line}" stroke-width="2"/>
  <path d="M548 1168Q600 1136 652 1168L700 1210H500Z" fill="url(#flap-shade)"/>`;
  const base = [
    paperSheet(W, H, { dark: true }),
    doubleRule(32, 32, W - 64, H - 64, C.rose, 10, 1.6, 0.8),
    text(W / 2, 150, EVENT.brand, { kind: "serif", size: 60, fill: C.cream }),
    text(W / 2, 200, "sepucuk kenangan untukmu", { kind: "italic", size: 28, fill: C.rose }),
    // tutup amplop terbuka di belakang foto
    `<g filter="url(#shadow)"><path d="${flap}" fill="${C.linen}"/></g>`,
    `<path d="${flap}" fill="#000" filter="url(#card)"/>`,
    `<path d="${liner}" fill="url(#lattice)"/>`,
    `<path d="${liner}" fill="none" stroke="${C.rose}" stroke-width="1.5"/>`,
    ...cards.map((c) => c.art),
    pocket,
    waxSeal(600, 1232, 74, 1.3),
    text(W / 2, 1400, "Untuk Tamu Istimewa", { kind: "italic", size: 34, fill: C.burgundy }),
    line(430, 1424, 770, 1424, C.mocha, 1, 0.6),
    text(W / 2, 1466, `dari ${EVENT.brand}`, { kind: "label", size: 16, ls: 5, fill: C.mocha }),
    rule(W / 2, 1650, 170, C.rose, 6),
    text(W / 2, 1712, `${EVENT.name}  ·  ${EVENT.date}`, { kind: "label", size: 17, ls: 5, fill: C.rose }),
  ].join("\n");
  return { slots: cards.map((c) => c.slot), base };
}

/** Kartu pos dengan 4 perangko-foto bergerigi dan cap pos di tengah. */
function perangko() {
  const W = 1200;
  const H = 1800;
  const stamps = [
    stamp({ cx: 330, cy: 622, w: 470, h: 580, rot: -2 }),
    stamp({ cx: 870, cy: 630, w: 470, h: 580, rot: 1.5, value: "2026" }),
    stamp({ cx: 330, cy: 1232, w: 470, h: 580, rot: 1.2 }),
    stamp({ cx: 870, cy: 1222, w: 470, h: 580, rot: -1.8 }),
  ];
  const base = [
    paperSheet(W, H),
    doubleRule(36, 36, W - 72, H - 72, C.burgundy, 9, 2, 0.8),
    text(W / 2, 156, "Kartu Pos", { kind: "serif", size: 72, fill: C.burgundy }),
    text(W / 2, 204, "Carte Postale  ·  Post Card", { kind: "italic", size: 26, fill: C.mocha }),
    rule(W / 2, 246, 220, C.burgundy, 6),
    ...stamps.map((s) => s.art),
    line(600, 1586, 600, 1726, C.mocha, 1.2, 0.7),
    text(100, 1628, "Salam hangat dari", { kind: "italic", size: 28, fill: C.mocha, anchor: "start" }),
    text(100, 1690, EVENT.brand, { kind: "serif", size: 46, fill: C.burgundy, anchor: "start" }),
    text(640, 1608, "Kepada Yth.", { kind: "label", size: 14, ls: 4, fill: C.mocha, anchor: "start" }),
    text(640, 1652, "Tamu Istimewa", { kind: "italic", size: 30, fill: C.espresso, anchor: "start" }),
    line(640, 1666, 1100, 1666, C.mocha, 1, 0.6),
    text(640, 1708, `${EVENT.name}, ${EVENT.date}`, { kind: "italic", size: 22, fill: C.espresso, anchor: "start" }),
    line(640, 1722, 1100, 1722, C.mocha, 1, 0.6),
  ].join("\n");
  const over = postmark({ cx: 600, cy: 928, r: 112, rot: -8, waves: 1, waveLen: 340 });
  return { slots: stamps.map((s) => s.slot), base, over };
}

/** Surat berkop di kertas laid: foto utama bersudut album, 2 polaroid, segel lilin, tanda tangan. */
function surat() {
  const W = 1200;
  const H = 1800;
  const main = { x: 150, y: 410, width: 900, height: 580 };
  const cards = [
    polaroid({ cx: 330, cy: 1318, pw: 340, ph: 340, side: 22, top: 22, bottom: 76, rot: -4, caption: "i.", captionSize: 24 }),
    polaroid({ cx: 870, cy: 1308, pw: 340, ph: 340, side: 22, top: 22, bottom: 76, rot: 3.5, caption: "ii.", captionSize: 24 }),
  ];
  const base = [
    paperSheet(W, H, { laid: true }),
    doubleRule(40, 40, W - 80, H - 80, C.burgundy, 10, 2.5, 1),
    seal(W / 2, 134, 44, C.burgundy),
    text(W / 2, 236, EVENT.brand, { kind: "serif", size: 46, fill: C.burgundy }),
    text(W / 2, 270, "Studio Potret  ·  Sejak " + EVENT.roman, { kind: "label", size: 14, ls: 5, fill: C.mocha }),
    line(110, 300, 1090, 300, C.burgundy, 2.5),
    line(110, 308, 1090, 308, C.burgundy, 1),
    text(110, 370, "Dengan hormat,", { kind: "italic", size: 30, fill: C.espresso, anchor: "start" }),
    `<g filter="url(#shadow-soft)">${fillRect(main.x - 4, main.y - 4, main.width + 8, main.height + 8, C.cream)}</g>`,
    text(W / 2, 1062, "terlampir beberapa potret dari malam yang indah.", { kind: "italic", size: 28, fill: C.mocha }),
    ...cards.map((c) => c.art),
    waxSeal(600, 1412, 56, 2.1),
    text(110, 1630, "Perihal", { kind: "label", size: 14, ls: 4, fill: C.mocha, anchor: "start" }),
    text(110, 1672, EVENT.name, { kind: "italic", size: 28, fill: C.espresso, anchor: "start" }),
    text(110, 1708, EVENT.date, { kind: "label", size: 14, ls: 4, fill: C.mocha, anchor: "start" }),
    text(1090, 1622, "Salam hangat,", { kind: "italic", size: 30, fill: C.espresso, anchor: "end" }),
    text(1090, 1690, EVENT.brand, { kind: "italic", size: 52, fill: C.burgundy, anchor: "end", weight: 500 }),
    line(800, 1708, 1090, 1708, C.burgundy, 1, 0.6),
  ].join("\n");
  const over = photoCorners(main, C.burgundy, 58);
  return { slots: [main, ...cards.map((c) => c.slot)], base, over };
}

/** Halaman buku tahunan: 6 polaroid miring di kertas album, cap "Angkatan". */
function bukuTahunan() {
  const W = 1200;
  const H = 1800;
  const xs = [232, 600, 968];
  const ys = [566, 1066];
  const rots = [-3, 2, -1.5, 2.5, -2, 3];
  const cards = ys.flatMap((cy, r) =>
    xs.map((cx, c) => {
      const i = r * 3 + c;
      return polaroid({ cx, cy, pw: 290, ph: 320, side: 16, top: 16, bottom: 70, rot: rots[i], caption: `No. ${String(i + 1).padStart(2, "0")}`, captionSize: 22 });
    }),
  );
  const base = [
    paperSheet(W, H),
    doubleRule(32, 32, W - 64, H - 64, C.burgundy, 10, 2.5, 1),
    text(W / 2, 128, "Buku Tahunan", { kind: "label", size: 20, ls: 8, fill: C.mocha }),
    text(W / 2, 222, `Angkatan ${EVENT.year}`, { kind: "serif", size: 80, fill: C.burgundy }),
    rule(W / 2, 270, 200, C.burgundy, 6),
    ...cards.map((c) => c.art),
    text(W / 2, 1408, "“Sampai jumpa di cerita berikutnya.”", { kind: "italic", size: 38, fill: C.burgundy }),
    rule(W / 2, 1468, 150, C.burgundy, 6),
    text(120, 1640, EVENT.brand, { kind: "serif", size: 44, fill: C.burgundy, anchor: "start" }),
    text(120, 1684, `${EVENT.name}  ·  ${EVENT.date}`, { kind: "label", size: 15, ls: 4, fill: C.mocha, anchor: "start" }),
  ].join("\n");
  const over = postmark({ cx: 980, cy: 1630, r: 86, rot: -12, top: "Buku Tahunan · Resmi", bottom: `Angkatan ${EVENT.year}`, mid: "LULUS", sub: EVENT.roman, waves: 0 });
  return { slots: cards.map((c) => c.slot), base, over };
}

const FRAMES = [
  { id: "heritage-strip", name: "Heritage Strip", paper: "burgundy", width: 600, height: 1800, design: heritageStrip },
  { id: "grand-portrait", name: "Grand Portrait", paper: "cream", width: 1200, height: 1800, design: grandPortrait },
  { id: "amplop", name: "Amplop", paper: "burgundy", width: 1200, height: 1800, design: amplop },
  { id: "surat", name: "Surat", paper: "cream", width: 1200, height: 1800, design: surat },
  { id: "perangko", name: "Perangko", paper: "cream", width: 1200, height: 1800, design: perangko },
  { id: "buku-tahunan", name: "Buku Tahunan", paper: "cream", width: 1200, height: 1800, design: bukuTahunan },
];

mkdirSync(new URL("../public/frames/", import.meta.url), { recursive: true });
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
  writeFileSync(new URL(`../public/frames/${file}`, import.meta.url), svg);
  manifest.push({
    id: f.id,
    name: f.name,
    src: `/frames/${file}`,
    paper: f.paper,
    width: f.width,
    height: f.height,
    slots: slots.map((s) => (s.rotation ? s : { x: s.x, y: s.y, width: s.width, height: s.height })),
  });
}
writeFileSync(new URL("../src/data/frames.generated.json", import.meta.url), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${FRAMES.length} frames: ${FRAMES.map((f) => f.id).join(", ")}`);
