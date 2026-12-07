# DESIGN.md — Photobooth Self-Service

**Status:** Draft · **Dibuat:** 07-12-2026
**Dokumen terkait:** [PRD.md](./PRD.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [adr/](./adr/)
**Referensi visual:** [`references/color pallete.jpeg`](../references/color%20pallete.jpeg)

> **Cara pakai di Google Stitch:**
> 1. Tempel bagian **1–6** (design system) sebagai konteks/tema di Stitch, atau di awal prompt pertama.
> 2. Generate layar satu per satu dengan prompt di **bagian 7**. Satu prompt = satu layar.
> 3. Generate versi **landscape** dulu (1280×800), lalu minta versi **portrait** (1080×1920) dengan aturan di bagian 5.
>
> Spesifikasi visual ditulis dalam bahasa Inggris agar lebih akurat dibaca Stitch. Teks di layar (UI copy)
> tetap **Bahasa Indonesia** dan ditulis dalam tanda kutip. Semua harga, nama paket, dan nama frame adalah **placeholder**.

---

## 1. Product & Atmosphere

**Product:** A self-service photobooth kiosk app for campus and community events. The customer completes the whole
session alone on a touchscreen: choose package → pay → choose frame → choose filter → take photos → preview →
print → scan QR for the softcopy. No operator is needed unless something goes wrong.

**Brand name (placeholder):** "Photobooth"

**Mood:** Elegant, aesthetic, "old money", vintage-meets-modern. Think of a French maison, a heritage photo studio,
engraved stationery and a leather-bound album — rendered with a clean, modern, uncluttered layout.

- **Vintage side:** classic serif display type (Lora, with italic subtitles), cream paper backgrounds, deep burgundy
  and wine, thin hairline rules, letter-spaced uppercase labels, subtle film grain, photo-corner details.
- **Modern side:** generous whitespace, strict grid, big touch targets, flat surfaces with soft shadows,
  clear hierarchy, one primary action per screen, clean sans-serif body (Onest).
- **Palette feel:** a restrained monochrome "maison" look — cream paper, burgundy ink, dark wine rooms.
  No gold, no green, no other hues.
- **Avoid:** neon, saturated gradients, playful cartoon icons, emoji, glassmorphism, heavy ornament,
  clip-art flourishes, busy damask patterns. Elegance comes from restraint.

---

## 2. Colour Palette

Empat warna inti diambil dari `references/color pallete.jpeg`. Token bertanda *turunan* tidak ada di referensi;
dibuat dari warna inti hanya untuk kebutuhan fungsional (teks sekunder, garis, status).

| Token | Hex | Sumber | Role |
|---|---|---|---|
| `cream` | `#F6F3E4` | referensi | Background of light screens; text on dark screens |
| `burgundy` | `#4D0C12` | referensi | **Primary**: primary buttons, selected states, headings and hairlines on cream |
| `wine` | `#30050E` | referensi | Dark full-bleed screens (START, camera, countdown, Selesai); pressed state of primary |
| `espresso` | `#1E100F` | referensi | Body text on cream; dim overlay behind dialogs (70% opacity) |
| `linen` | `#EDE6D3` | turunan | Cards and panels on cream |
| `mocha` | `#6E5A55` | turunan | Secondary text, captions, helper text on cream |
| `line` | `#D8CCBA` | turunan | Borders, dividers, inactive stepper on cream |
| `rose` | `#C9A9A6` | turunan | Secondary text and hairlines on `wine` |
| `success` | `#3F5E3A` | turunan | Success state (icon + text) |
| `error` | `#B3261E` | turunan | Error state; brighter red so it never reads as the burgundy brand colour |

**Contrast (WCAG):** on `cream` — `espresso` 16.6:1, `burgundy` 13.7:1, `success` 6.6:1, `error` 5.9:1, `mocha` 5.8:1.
`cream` on `burgundy` 13.7:1; `rose` on `wine` 8.4:1. `line` and `rose` on cream are decoration only, never text.
`burgundy` and `wine` are almost identical in lightness (1.2:1): never put burgundy text or buttons on wine.

---

## 3. Typography

Heading: **Lora** · Paragraph/UI: **Onest** (both on Google Fonts).

| Style | Font | Size (landscape) | Use |
|---|---|---|---|
| Display | Lora, 600 | 64–80 px | START title, "Terima Kasih" |
| Heading 1 | Lora, 600 | 40 px | Screen title (one per screen) |
| Heading 2 | Lora, 600 | 28 px | Card titles, package names |
| Subtitle | Lora, 400 italic | 24 px | One-line tagline under Display / Heading 1 (as in the reference) |
| Overline | Onest, 600, uppercase, letter-spacing 0.16em | 14 px | Step label ("LANGKAH 2 DARI 7"), section labels, tags |
| Body | Onest, 400 | 20 px | Instructions, descriptions |
| Button | Onest, 600, letter-spacing 0.02em | 20 px | All buttons |
| Price | Lora, 600 | 32–48 px | Prices, totals |
| Timer | Onest, 600, tabular figures | 28 px | Session timer `mm:ss` (tabular so digits do not jump) |
| Countdown | Lora, 500 | 240 px | 3-2-1 countdown over live view |

Kiosk text is read from ~60–80 cm away: **never below 16 px**; body 20 px.

---

## 4. Shape, Spacing, Elevation, Texture

- **Spacing scale:** 8, 16, 24, 32, 48, 64 px. Screen padding 48 px (landscape), 40 px (portrait).
- **Corner radius:** small and refined — 4 px for buttons and inputs, 8 px for cards. No pill buttons, no big rounding.
- **Borders:** 1 px `line` on cards; selected card gets a 2 px `burgundy` border plus an inner 1 px `burgundy`
  hairline inset 4 px (double-rule, like engraved stationery).
- **Elevation:** one soft shadow only, `0 8px 24px rgba(30, 16, 15, 0.10)`, for cards and dialogs on cream.
  No shadows on wine screens.
- **Texture:** very subtle paper/film-grain noise on `cream` and `wine` backgrounds (opacity ≤ 4%).
  None over the live camera view.
- **Ornament:** a thin hairline rule with a small centred diamond `—◆—` (`burgundy` on cream, `rose` on wine)
  may separate the title from content. Max one ornament per screen.
- **Photos & frames:** shown with a thin cream mat and a soft shadow, like a printed photograph on a table.
- **Icons:** thin line icons (1.5 px stroke): `burgundy` on cream, `cream` on wine. No filled or colourful icons.
- **Motion:** calm and damped, like turning a page of an album. Durations `fast` 200 ms (press, select),
  `base` 300 ms (enter, status change), `slow` 400 ms (photo placed, dialog). Easing ease-out
  `cubic-bezier(0.22, 1, 0.36, 1)`. No bounce, no overshoot, no looping motion except the very slow START collage.
  The only dramatic moment is the countdown and shutter flash on the capture screen. Respect `prefers-reduced-motion`.
  Moments and implementation: [ARCHITECTURE.md §5a](./ARCHITECTURE.md).

---

## 5. Layout & Orientation

**Touch targets:** minimum 64 × 64 px; primary button height 72 px; 16 px minimum gap between tappable items.

**Light vs dark screens:**
- `wine` (dark): START, Ambil Foto + countdown, Selesai — moments of "entering the room".
- `cream` (light): every choice and status screen — Paket, Bayar, Frame, Filter, Preview, Cetak.

### Shared screen structure

```
┌─────────────────────────────────────────────┐
│ Header: brand (small Lora) · step indicator · session timer (when active)
├─────────────────────────────────────────────┤
│ Title (Heading 1) + one-line instruction (Body, mocha)
│
│ Main content
│
├─────────────────────────────────────────────┤
│ Footer: [ Kembali ] (secondary, left)          [ Lanjut ] (primary, right)
└─────────────────────────────────────────────┘
```

- **Step indicator:** 7 steps — Paket · Bayar · Frame · Filter · Foto · Preview · Cetak. Uppercase Onest labels
  joined by a thin line. On cream: current step `burgundy` with a filled dot, done steps `burgundy`, upcoming `line`.
  On wine: current/done `cream`, upcoming `rose`. Not shown on START and Selesai.
- **Session timer:** top right, Timer style, `mm:ss`, inside a thin-bordered box. Under 60 s: `error` text on cream
  screens; `cream`-filled box with `wine` text on dark screens.

### Landscape (primary) — 1280 × 800

- Content uses a 12-column grid, max width 1184 px.
- Screens with a camera or photo use a **split layout**: media left (7 columns), controls right (5 columns).

### Portrait (kiosk) — 1080 × 1920

- Same components, stacked vertically.
- Camera/photo on top (about 55–60% of height), controls below.
- Footer buttons become full-width and stacked: primary on top, secondary below.
- Primary actions sit in the **lower half** of the screen so shorter users can reach them.
- Card grids switch from 3–4 columns to 2 columns.

---

## 6. Components

- **Primary button:** `burgundy` fill, `cream` text, 4 px radius, 72 px tall. Pressed: `wine`.
  Disabled: `line` fill, `mocha` text. **On wine screens** it inverts: `cream` fill, `burgundy` text.
- **Secondary button:** transparent, 1 px `burgundy` border, `burgundy` text (on wine: `cream` border and text).
- **Text button:** `burgundy` text with a thin underline, for low-priority actions ("Hubungi operator").
- **Selectable card** (package, frame, payment method): `linen` fill, 8 px radius, title in Lora, details in Onest.
  Selected = double-rule border (see §4) plus a small `burgundy` tag with `cream` text "TERPILIH" in the corner.
- **Quantity stepper:** `[ − ]  3 lembar  [ + ]`, buttons 64 px square with 1 px `burgundy` border, number in Lora.
- **Price summary box:** `linen` panel with rows (label left, amount right), a thin `burgundy` hairline,
  then the total in `burgundy` Lora 40 px.
- **Filter chip:** square thumbnail of the live view with the filter applied, label below; selected chip gets
  the double-rule border.
- **Slot strip:** row of small thumbnails, one per frame slot, showing taken / current / empty states.
  Empty = dashed outline with slot number (`line` on cream, `rose` on wine).
- **Status panel** (payment, printing): centred, large thin line icon, Lora heading, one line of body text,
  thin progress bar in `burgundy` on `line`.
- **Simulation badge:** small outlined `mocha` tag "SIMULASI" on the Bayar and Cetak screens (this is a prototype;
  payment and printing are not real).
- **Alert / error panel:** `cream` card with a 4 px `error` left border, an `error` line icon, Lora heading,
  body text, and actions.
- **Toast:** `espresso` bar with `cream` text, bottom centre, auto-hide 3 s.

---

## 7. Screens (Stitch prompts)

Each prompt assumes the design system above. All copy is Bahasa Indonesia. Generate in landscape 1280 × 800 first.

### S-01 START (US-01)

> Landing screen of an elegant old-money photobooth kiosk. Full-bleed `wine` (#30050E) background with subtle
> film grain. Centred composition in `cream` (#F6F3E4): small Onest overline "SELAMAT DATANG", large Lora display
> title "Photobooth", a thin `rose` hairline with a small diamond ornament, Lora italic subtitle "Abadikan momenmu
> dalam beberapa langkah." Below, one large inverted primary button "Mulai" (cream fill, burgundy #4D0C12 text,
> wide, 72 px tall). Beside the title, a tasteful collage of 2–3 vintage-style photo strips with cream mats,
> slightly rotated. Bottom small `rose` text "Sentuh layar untuk memulai". No header, no stepper.

### S-02 Pilih Paket (US-02)

> Package selection screen on `cream`. Header with brand and step indicator (step 1 "Paket" active). Lora title
> "Pilih Paket", instruction "Harga sudah termasuk 2 lembar cetak." Three selectable `linen` cards in a row:
> "Classic" (Rp 25.000, sesi 5 menit), "Signature" (Rp 35.000, sesi 8 menit), "Grand" (Rp 50.000, sesi 12 menit);
> each shows name in Lora, price in burgundy Lora numerals, duration, and "Termasuk 2 lembar cetak". "Signature" is
> selected (double-rule burgundy border, "TERPILIH" tag). Below: a row "Cetak tambahan" with a quantity stepper
> (current "2 lembar") and helper text "Rp 5.000 per lembar tambahan". Right side or bottom: price summary box —
> "Paket Signature Rp 35.000", "Cetak tambahan 0 × Rp 5.000 Rp 0", total "Rp 35.000".
> Footer: "Kembali" and "Lanjut ke Pembayaran".

### S-03 Pembayaran (US-03, simulated)

> Payment screen on `cream`, split layout. Left: two selectable payment method cards "QRIS" and "Transfer Bank"
> (QRIS selected), and a payment summary (package, extra prints, total "Rp 35.000" in large burgundy Lora).
> Right: a `linen` panel with a placeholder QRIS code inside a thin burgundy hairline frame, text "Pindai dengan
> aplikasi e-wallet atau m-banking", a status line with a small spinner "Menunggu pembayaran…" and an outlined
> "SIMULASI" badge. Footer: "Kembali" only. Step indicator on "Bayar".
>
> **Variant S-03b — Berhasil:** same layout, right panel replaced by a `success` line check icon, Lora heading
> "Pembayaran Berhasil", body "Lanjut memilih frame…", auto-continue.

### S-04 Pilih Frame (US-04)

> Frame selection screen on `cream`. Lora title "Pilih Frame", instruction "Jumlah foto mengikuti slot pada frame."
> Grid of 4 frame cards, each showing a frame preview with placeholder slots: "Heritage Strip" (3 foto, vertical
> strip), "Grand Portrait" (1 foto), "Gallery Grid" (4 foto, 2×2), "Monogram" (2 foto). Frames are elegant: cream
> paper or burgundy paper, thin hairline borders, small Lora monogram at the bottom. Each card label shows name
> and photo count ("3 foto"). One selected. Footer: "Kembali", "Lanjut". Step indicator on "Frame".

### S-05 Pilih Filter (US-05)

> Filter selection on `cream`, split layout. Left (large): live camera preview with the selected filter applied,
> inside a cream mat with soft shadow. Right: Lora title "Pilih Filter", instruction "Filter yang sama dipakai di
> hasil cetak.", then a 2×2 grid of filter chips with small live thumbnails: "Normal", "Hitam Putih", "Sepia",
> "Hangat". "Sepia" selected. Footer: "Kembali", "Mulai Foto". Step indicator on "Filter".

### S-06 Ambil Foto (US-06)

> Photo capture screen on a dark `wine` background. Large live camera view centre-left with filter applied, thin
> `rose` hairline outline. Header in `cream`: step "Foto" and session timer "07:42" top right. Right column:
> overline "FOTO 2 DARI 3", instruction "Lihat ke kamera dan bersiap.", the slot strip (slot 1 filled thumbnail,
> slot 2 current with `cream` outline, slot 3 empty dashed `rose`), and a large inverted primary button
> "Ambil Foto" (cream fill, burgundy text).
>
> **Variant S-06b — Countdown:** same screen, a huge Lora "3" in `cream` centred over the live view with a soft
> `wine` vignette, Lora italic "Senyum!" below. Buttons hidden.

### S-07 Preview (US-07)

> Preview screen on `cream`, split layout. Left: the composed final photo (selected frame with all 3 photos placed,
> sepia filter) shown as a printed photo on a cream mat with soft shadow. Right: Lora title "Hasilmu", session timer
> in header ("05:10"), instruction "Ketuk foto untuk mengulang selama waktu masih ada.", the slot strip with a small
> "Ulangi" text button under each thumbnail, then the primary button "Cetak Sekarang" and info line
> "Akan dicetak: 2 lembar". Step indicator on "Preview".

### S-08 Mencetak (US-08, simulated)

> Printing status screen on `cream`. Centred status panel: thin line printer icon in burgundy, Lora heading
> "Sedang Mencetak", body "Lembar 1 dari 2", burgundy progress bar, small "SIMULASI" badge. Beside it, the final
> photo slowly "emerging", like a print coming out of a slot. No footer buttons. Step indicator on "Cetak".

### S-09 Selesai & QR (US-09)

> Closing screen on full-bleed `wine`, no stepper, text in `cream`. Left: large Lora display "Terima Kasih",
> `rose` hairline with diamond, body "Ambil hasil cetakmu di bawah. Pindai QR untuk menyimpan softcopy di HP."
> Right: `cream` card with a QR code in `espresso` inside a thin burgundy hairline frame, caption
> "Pindai untuk mengunduh" and small `mocha` text "Tautan contoh, belum aktif pada prototipe."
> Bottom: secondary button "Selesai" (cream outline) and small `rose` text "Kembali ke awal otomatis dalam
> 30 detik. Data sesimu akan dihapus."

---

## 8. Special States (generate as separate screens)

### E-01 Kamera tidak terdeteksi (AC-06.4)

> Same layout as S-06 (wine background) but the camera area is empty with a `rose` hairline border and a thin
> `cream` "camera-off" line icon. A `cream` alert panel with `error` left border: Lora heading "Kamera tidak
> terdeteksi", body "Pastikan izin kamera diizinkan dan kamera terhubung.", primary button "Coba Lagi",
> text button "Hubungi operator". Capture button disabled.

### E-02 Waktu sesi habis

> `cream` dialog over the preview screen (dimmed with `espresso` at 70%): Lora heading "Waktu Habis", body
> "Foto yang kosong akan diambil otomatis, lalu hasilmu langsung dicetak.", a small Lora countdown "3". No buttons.

### E-03 Foto hilang setelah refresh

> `cream` info panel over the capture screen: Lora heading "Foto perlu diambil ulang", body "Halaman dimuat ulang
> sehingga foto sebelumnya terhapus. Pilihan paket, frame, dan filter tetap tersimpan.", primary button
> "Ambil Ulang Foto".

---

## 9. Do & Don't

| Do | Don't |
|---|---|
| One primary action per screen, bottom right (landscape) or bottom full-width (portrait) | Two equally loud buttons side by side |
| Lora for titles, italic subtitles, names, and prices; Onest for everything else | Lora for body text or buttons; script/calligraphy fonts |
| Only the colours in §2; burgundy carries the brand | Gold, green, or any hue outside §2; metallic gradients |
| `wine` screens for START, camera, and Selesai; `cream` screens for choices | Burgundy text or buttons directly on `wine` |
| Real photo placeholders with cream mats and soft shadows | Flat grey boxes with no framing |
| Calm, short instructions ("Lihat ke kamera dan bersiap.") | Long paragraphs or technical errors |
| Label simulated parts with "SIMULASI" | Pretending payment or printing is real |
