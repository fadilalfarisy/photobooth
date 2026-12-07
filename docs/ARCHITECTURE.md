# Arsitektur: Software Photobooth (Prototipe Self-Service)

**Status:** Draft · **Penulis:** [Nama kamu] · **Dibuat:** 07-12-2026
**Dokumen terkait:** [PRD.md](./PRD.md) · [wireframes.md](./wireframes.md) · [adr/](./adr/)

---

## 1. Konteks Singkat

- **Yang dibangun:** prototipe **website** untuk alur photobooth self-service (PRD bagian "Sistem Photobooth Self-Service").
  Tujuannya memvalidasi alur dan interaksi. Ini bukan sistem produksi.
- **Model operasional (target akhir):** customer menyelesaikan sesi sendiri. Operator hanya membantu bila ada gangguan,
  misalnya cetak bermasalah atau QRIS tidak terbayar. **Mode operator belum masuk prototipe ini.**
- **Tanpa API dan tanpa backend:** semua data (paket, harga, frame, filter) adalah data dummy statis di kode.
  Pembayaran dan cetak disimulasikan dan selalu berhasil.
- **Perangkat booth final belum ditentukan**, jadi prototipe dibuat sebagai web agar bisa dicoba di laptop maupun tablet.
- **Tim dan jadwal:** solo developer. Tenggat belum ditentukan.
- **Prinsip yang memandu:** seluruh logika berjalan di browser, data dummy terpusat di satu tempat agar mudah diganti
  dengan API nanti, dan tidak ada data customer yang tertinggal setelah sesi selesai.

---

## 2. Stack dan Alasannya

Versi di bawah adalah versi stabil terbaru di npm per 07-12-2026. Versi dikunci di `package.json` saat project dibuat.

| Layer | Pilihan | Versi | Alasan singkat |
|---|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Next 16.x, React 19.x | Pilihan pemilik project; routing berbasis folder cocok untuk alur multi-langkah; deploy mudah ke Vercel |
| UI | shadcn/ui + Tailwind CSS | Tailwind 4.x | Pilihan pemilik project; komponen siap pakai yang bisa diubah langsung di kode |
| Kamera | `navigator.mediaDevices.getUserMedia` (API browser) | n/a | Webcam asli tanpa library tambahan |
| Komposisi foto | HTML Canvas (API browser) | n/a | Menggabungkan foto, frame, dan filter menjadi satu gambar |
| QR code | `qrcode.react` | 4.x | Menampilkan QR berisi URL dummy |
| State sesi | React Context + `sessionStorage` | n/a | Lihat §6 |
| Hosting | Vercel | n/a | Bisa dibagikan lewat link; HTTPS bawaan (wajib untuk akses webcam) |

### Teknologi baru vs yang sudah dikuasai

> **Perlu diisi:** status penguasaan (sudah familiar / baru) untuk Next.js App Router, shadcn/ui, Tailwind 4,
> getUserMedia, dan Canvas. Belum dijawab di interview.

| Teknologi | Status | Rencana belajar |
|---|---|---|
| Next.js App Router | ? | ? |
| shadcn/ui + Tailwind | ? | ? |
| getUserMedia + Canvas | ? | ? |

---

## 3. Gambaran Sistem

```mermaid
flowchart LR
    U["Customer<br/>(layar booth)"]

    subgraph BR["Browser booth"]
        APP["Next.js app<br/>(halaman alur customer)"]
        CTX["Session Context<br/>(memori)"]
        SS[("sessionStorage<br/>(pilihan sesi)")]
        DATA["Data dummy<br/>(paket, frame, filter)"]
        CAM["Webcam<br/>(getUserMedia)"]
    end

    subgraph V["Vercel"]
        ST["File statis + JS"]
    end

    U --> APP
    ST -->|"1. muat aplikasi (HTTPS)"| APP
    APP --> CTX
    CTX <--> SS
    APP --> DATA
    CAM -->|"2. stream video"| APP
```

Tidak ada server API, database, payment gateway, atau printer sungguhan di prototipe ini. Setelah aplikasi termuat,
semua proses terjadi di browser.

---

## 4. Arsitektur Frontend

### Alur halaman (alur customer)

```mermaid
flowchart LR
    S["/ START"] --> P["/paket"]
    P --> B["/bayar"]
    B --> F["/frame"]
    F --> FL["/filter"]
    FL --> FT["/foto"]
    FT --> PV["/preview"]
    PV -->|"retake (selama waktu masih ada)"| FT
    PV --> C["/cetak"]
    C --> D["/selesai (QR)"]
    D -->|"sesi dihapus"| S
```

Urutan halaman mengikuti urutan user story di PRD (US-01 s.d. US-09).

### Lapisan dan aturan dependensi

```mermaid
flowchart TB
    PG["app/ (halaman per langkah)"] --> CMP["components/ (UI, shadcn)"]
    PG --> HK["hooks/ (useCamera, useSessionTimer, useCountdown)"]
    PG --> SES["session/ (Context + persist ke sessionStorage)"]
    HK --> LIB["lib/ (compose canvas, hitung harga)"]
    SES --> DT["data/ (dummy: paket, frame, filter)"]
    LIB --> DT
```

| Lapisan | Boleh | **Tidak boleh** |
|---|---|---|
| `app/` halaman | Menyusun UI satu langkah, membaca dan mengubah sesi, navigasi | Menghitung harga atau mengolah canvas langsung |
| `components/` | Tampilan dan interaksi UI | Mengakses sessionStorage atau data dummy langsung |
| `hooks/` | Mengelola kamera, timer, dan countdown | Navigasi antarhalaman |
| `session/` | Satu-satunya tempat yang membaca dan menulis `sessionStorage` | Logika tampilan |
| `lib/` | Fungsi murni: hitung total harga, gabungkan foto + frame + filter | Bergantung pada React |
| `data/` | Data dummy statis yang ditandai jelas sebagai placeholder | Logika apa pun |

**Alasan:** saat prototipe naik ke versi produksi, hanya `data/` (diganti panggilan API) dan sebagian `session/`
yang perlu berubah. Fungsi di `lib/` bisa dites unit tanpa browser.

### Struktur folder

```
photobooth/
├── src/
│   ├── app/
│   │   ├── page.tsx          # START (US-01)
│   │   ├── paket/            # US-02
│   │   ├── bayar/            # US-03 (simulasi)
│   │   ├── frame/            # US-04
│   │   ├── filter/           # US-05
│   │   ├── foto/             # US-06
│   │   ├── preview/          # US-07
│   │   ├── cetak/            # US-08 (simulasi)
│   │   └── selesai/          # US-09 (QR dummy)
│   ├── components/
│   │   └── ui/               # komponen shadcn
│   ├── hooks/                # useCamera, useSessionTimer, useCountdown
│   ├── session/              # SessionProvider, tipe sesi, persist
│   ├── lib/                  # pricing.ts, compose.ts
│   └── data/                 # packages.ts, frames.ts, filters.ts (dummy)
├── public/frames/            # gambar frame PNG transparan (dummy)
└── docs/                     # PRD.md, ARCHITECTURE.md, wireframes.md, adr/
```

### Model data dummy (bentuk, bukan nilai)

- **Paket:** nama, harga dasar (sudah termasuk 2 lembar cetak, AC-02.2), harga per lembar tambahan, **durasi sesi**.
  Semua angka adalah placeholder.
- **Frame:** nama, gambar PNG, dan **daftar slot foto** (posisi dan ukuran). Jumlah foto per sesi ditentukan oleh
  jumlah slot di frame yang dipilih.
- **Filter:** nama dan nilai CSS `filter` (mis. normal, hitam-putih, sepia, hangat). Filter yang sama dipakai
  di live view dan saat komposisi canvas agar hasilnya konsisten.

---

## 5. Alur Data Utama

### Pengambilan foto sampai preview (US-06, US-07)

```mermaid
sequenceDiagram
    actor U as Customer
    participant P as Halaman /foto
    participant CAM as useCamera
    participant T as useSessionTimer
    participant L as lib/compose
    participant S as Session Context

    P->>CAM: Minta akses webcam
    CAM-->>P: Stream video (live view + filter CSS)
    loop Untuk setiap slot di frame
        U->>P: Tekan "Ambil foto"
        P->>P: Countdown 3 detik
        P->>CAM: Ambil frame video
        CAM-->>P: Gambar
        P->>S: Simpan foto ke slot (memori)
    end
    P->>L: Gabungkan foto + frame + filter
    L-->>P: Gambar akhir
    P->>U: Arahkan ke /preview
    alt Customer retake dan waktu masih ada
        U->>P: Ulangi slot yang dipilih
    else Waktu habis
        T->>P: Slot kosong difoto otomatis (countdown 3 detik)
        P->>U: Lanjut ke /cetak
    end
```

**Jalur gagal:** jika izin webcam ditolak atau webcam tidak ditemukan (AC-06.4), halaman menampilkan pesan error,
tombol **"Coba lagi"**, dan teks **"Hubungi operator"**. Proses foto berhenti sampai kamera tersedia.

### Aturan timer sesi

- Durasi timer berasal dari **paket yang dipilih** (nilai placeholder di `data/packages.ts`).
- Selama waktu masih ada, customer bebas mengulang foto di layar preview.
- Saat waktu habis: slot yang sudah terisi memakai foto terakhirnya, slot yang masih kosong difoto otomatis,
  lalu alur lanjut ke cetak.

### Simulasi pembayaran dan cetak

- `/bayar` menampilkan pilihan metode, total harga, dan QRIS dummy, lalu otomatis dianggap **berhasil** setelah
  jeda singkat.
- `/cetak` menampilkan status pencetakan sesuai jumlah lembar, lalu otomatis **berhasil**.
- Jalur gagal pembayaran (AC-03.4) dan printer (AC-08.4) **tidak disimulasikan** di prototipe ini.

---

## 6. Penyimpanan Sesi dan Privasi

| Data | Disimpan di | Alasan |
|---|---|---|
| Langkah aktif, paket, jumlah cetak, frame, filter | `sessionStorage` | Kecil; tetap ada setelah refresh; hilang saat tab ditutup |
| Foto mentah dan hasil komposisi | **Memori saja** (React state) | Foto base64 sekitar 0,3–1 MB per gambar, bisa melewati batas ~5 MB storage browser |
| Stream webcam | Tidak disimpan | Dimatikan saat keluar dari halaman foto |

**Aturan penghapusan:** semua data sesi (sessionStorage dan memori) dihapus saat customer kembali ke START dari
`/selesai`. Ini penting karena tab kiosk biasanya tidak pernah ditutup, sehingga tanpa penghapusan, data customer
sebelumnya bisa terlihat oleh customer berikutnya.

**Trade-off yang diakui:** jika halaman di-refresh di tengah atau setelah sesi foto, pilihan tetap ada tetapi
**foto hilang**, sehingga customer harus mengulang pengambilan foto.

---

## 7. Deployment

```mermaid
flowchart LR
    Dev["Developer"] -->|"git push"| GH["GitHub"]
    GH -->|"deploy otomatis"| V["Vercel"]
    V --> B["Browser booth / penguji"]
```

| Lingkungan | Tujuan |
|---|---|
| Local (`npm run dev`) | Pengembangan; webcam berfungsi di `localhost` |
| Vercel | Demo lewat link; HTTPS diperlukan agar browser mengizinkan akses webcam |

Tidak ada environment variable atau secret karena tidak ada API.

---

## 8. Batasan yang Diketahui

| Batasan saat ini | Kapan jadi masalah | Langkah berikutnya |
|---|---|---|
| Pembayaran dan cetak selalu berhasil | Saat menguji alur error (AC-03.4, AC-08.4) | Tambah simulasi gagal, lalu integrasi payment gateway dan printer sungguhan |
| Tidak ada mode operator | Saat ada gangguan di acara nyata | Layar operator dengan PIN untuk cetak ulang atau konfirmasi bayar manual |
| QR berisi URL dummy | Customer mencoba memindai QR | Backend + penyimpanan cloud + halaman unduh (AC-09.2) |
| Foto hanya di memori | Refresh atau crash di tengah sesi | IndexedDB atau penyimpanan lokal di aplikasi booth |
| Tidak ada panel admin | Harga, frame, atau filter perlu diubah | Panel admin (US-10, US-11) setelah ada backend |
| Webcam browser, bukan kamera DSLR | Kualitas foto untuk produksi | Tentukan perangkat dan kamera final, lalu evaluasi ulang platform (web vs desktop app) |

---

## 9. Daftar Keputusan (ADR)

| ID | Keputusan | Berkas |
|---|---|---|
| 0001 | Prototipe web statis tanpa backend dengan data dummy | [0001-prototipe-web-tanpa-backend.md](./adr/0001-prototipe-web-tanpa-backend.md) |
| 0002 | Pilihan sesi di sessionStorage, foto hanya di memori | [0002-sesi-di-sessionstorage-foto-di-memori.md](./adr/0002-sesi-di-sessionstorage-foto-di-memori.md) |

Pilihan Next.js + shadcn/ui + Tailwind tidak dibuatkan ADR: ini preferensi pemilik project tanpa alternatif yang
ditimbang serius, dan alasannya sudah cukup di §2.

---

## 10. Pertanyaan Terbuka

1. **Kapan timer sesi mulai berjalan?** Sejak pembayaran berhasil, sejak masuk halaman foto, atau sejak jepretan pertama?
2. **Tenggat prototipe** dan jam kerja per minggu.
3. **Status penguasaan teknologi** (tabel di §2).
4. Apakah ada batas waktu idle (customer meninggalkan booth di tengah sesi) yang mengembalikan layar ke START?
