# Wireframe: Photobooth Self-Service (Prototipe)

**Status:** Draft · **Dibuat:** 07-12-2026
**Referensi visual:** `references/wireframes/` (start, pilih paket, bayar, pilih frame, foto, edit).
**Dokumen terkait:** [PRD.md](./PRD.md) · [design.md](./design.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [GLOSSARY.md](../GLOSSARY.md)

> **Satu fakta, satu rumah:** dokumen ini pemilik tunggal **inventaris layar, rute, dan peta navigasi**.
> Tampilan visual tiap layar ada di [design.md §7–8](./design.md). Aturan Waktu Foto, idle timeout, dan simulasi
> ada di [ARCHITECTURE.md §5](./ARCHITECTURE.md). Prototipe tidak punya API, jadi kolom sumber data merujuk ke `src/data/`.

---

## 1. Inventaris Layar

| ID | Layar | Rute | Story | AC yang ditunjukkan | Sumber data |
|---|---|---|---|---|---|
| S-01 | START | `/` | US-01 | n/a | n/a |
| S-02 | Pilih Paket | `/paket` | US-02 | AC-02.1, 02.2 (ketuk kartu = lanjut; jumlah Cetakan = bawaan Paket) | `data/packages.ts`, `lib/pricing.ts` |
| S-03 | Pembayaran (Simulasi) | `/bayar` | US-03 | AC-03.1, 03.2 (QRIS saja) | Paket + Cetakan dari Sesi |
| S-04 | Pilih Frame | `/frame` | US-04 | n/a (carousel 4 per halaman; ketuk kartu = mulai foto) | `data/frames.ts` |
| S-06 | Ambil Foto | `/foto` | US-06 | AC-06.1 s.d. 06.3 | webcam, Slot dari Frame |
| S-07 | Edit (Filter & Frame) | `/edit` | US-05, US-07 | n/a | foto di memori, `data/filters.ts`, Frame dengan jumlah Slot sama |
| S-08 | Mencetak (Simulasi) | `/cetak` | US-08 | AC-08.2, 08.3 | jumlah Cetakan dari Sesi |
| S-09 | Selesai & QR | `/selesai` | US-09 | AC-09.1 (QR dummy) | URL dummy |
| E-01 | Kamera tidak terdeteksi | state di `/foto` | US-06, US-12 | AC-06.4 | n/a |
| E-02 | Waktu Foto habis | dialog di `/foto` atau `/edit` | US-07 | n/a | n/a |
| E-03 | Foto hilang setelah refresh | state di `/foto` atau `/edit` | US-12 | n/a | n/a |

Tidak ada di prototipe: verifikasi bayar (AC-03.3 s.d. 03.5), gangguan printer (AC-08.4), halaman unduh (AC-09.2),
upload ulang (AC-09.4), panel admin (US-10, US-11). Lihat [ADR-0001](./adr/0001-prototipe-web-tanpa-backend.md).

---

## 2. Peta Navigasi

```mermaid
flowchart LR
    S["S-01 START"] -->|Mulai| P["S-02 Paket"]
    P -->|"idle 60 dtk"| S
    P --> B["S-03 Bayar"]
    B -->|"berhasil (5 dtk)"| F["S-04 Frame"]
    F -->|"ketuk Frame: Waktu Foto mulai"| FT["S-06 Foto"]
    FT -->|"semua Slot terisi"| PV["S-07 Edit"]
    PV -->|"Ulangi Slot N"| FT
    PV -->|"Cetak Sekarang"| C["S-08 Cetak"]
    PV -.->|"Waktu Foto habis (E-02)"| C
    FT -.->|"Waktu Foto habis (E-02)"| C
    FT -.->|"kamera gagal"| E1["E-01"]
    E1 -.->|"Coba Lagi / Pakai foto contoh"| FT
    C --> D["S-09 Selesai"]
    D -->|"Selesai atau 30 dtk: Sesi dihapus"| S
```

- **Kembali** hanya ada di Bayar (sebelum berhasil); Paket kembali ke START lewat idle 60 dtk. Tidak ada Kembali setelah foto pertama
  diambil, kecuali lewat Ulangi.
- **Guard:** membuka rute tanpa pilihan sebelumnya mengarah ke langkah pertama yang belum diisi. Membuka `/edit`
  atau `/cetak` setelah refresh tanpa foto memunculkan E-03 dan mengarah ke `/foto`.
- **Menu demo** (tombol kecil di pojok, di luar alur customer): lompat ke S-01 s.d. S-09 dengan data dummy default,
  serta memicu E-01, E-02, dan E-03.

---

## 3. Alur Kritis

Happy path dari START sampai QR, dengan Frame 3 Slot dan tanpa Ulangi:

1. Mulai → 2. ketuk kartu Paket → (bayar QRIS, tunggu 5 dtk) → 3. ketuk Frame → 4–6. Ambil Foto × 3 →
(Edit: Filter opsional) → 7. Cetak Sekarang → (cetak simulasi) → QR tampil.

**7 sentuhan**. Filter dan Frame lain di layar Edit opsional.

---

## 4. Uji Usability Singkat

Uji dengan 3–5 orang yang cocok dengan persona customer, tanpa penjelasan. Tugas: **(1)** "Ambil foto dengan filter hitam
putih." **(2)** "Ulangi foto kedua." **(3)** "Simpan hasilnya ke HP." Target: tugas 1 selesai
tanpa bantuan. Catat di mana penguji ragu.

| Tugas | Waktu / hambatan | Perbaikan |
|---|---|---|
| 1. Sesi lengkap, 3 Cetakan, hitam putih | | |
| 2. Ulangi foto kedua | | |
| 3. Temukan QR Softcopy | | |
