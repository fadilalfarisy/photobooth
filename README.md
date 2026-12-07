# Photobooth (Prototipe Self-Service)

Prototipe web untuk alur photobooth self-service. Semua data dummy, pembayaran dan cetak disimulasikan,
tanpa backend. Lihat [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000 (webcam berfungsi di localhost)
npm run build      # build produksi
npm run lint
npm run typecheck
npm test           # vitest: harga, Slot, guard alur
```

Menu demo tersembunyi ada di pojok kiri atas (ikon kecil): lompat ke S-01 s.d. S-09 dan memicu E-01 s.d. E-03.

## Struktur

| Folder | Isi |
|---|---|
| `src/app/` | Satu route per langkah: `/` → `/paket` → `/bayar` → `/frame` → `/filter` → `/foto` → `/preview` → `/cetak` → `/selesai` |
| `src/app/_flow/`, `_demo/` | Guard alur, dialog Waktu Habis, menu demo |
| `src/components/` | UI. `ui/` berisi komponen shadcn (`npx shadcn@latest add <nama>`); `motion/` token dan varian gerak |
| `src/hooks/` | `useCamera`, `useCountdown`, `useSessionTimer`, `useIdleTimeout`, `useComposite` |
| `src/session/` | `SessionProvider`/`useSession`. Satu-satunya tempat yang menyentuh `sessionStorage` |
| `src/lib/` | Fungsi murni: `pricing.ts`, `slots.ts`, `flow.ts` (dites), `compose.ts`, `sample-photo.ts` |
| `src/data/` | Data dummy: paket, frame, filter |
| `public/frames/` | Gambar frame dummy (area slot transparan), dibuat oleh `node scripts/generate-frames.mjs` |

Tema warna dan font mengikuti [docs/design.md](./docs/design.md). Layar gelap (wine) memakai class `dark`
di pembungkus layar (`<StepShell dark>`).
