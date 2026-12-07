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
- **Tim dan jadwal:** solo developer. Tenggat prototipe **Rabu, 9 Desember 2026**. Urutan prioritas: alur happy path
  9 layar, lalu E-01 (kamera), E-03 (refresh), E-02 (Waktu Foto habis), terakhir menu demo.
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
| Animasi | `motion` (`motion/react`) + `tw-animate-css` | motion 15.x | `motion` untuk gerak yang butuh state dan urutan (countdown, shutter, cetak); `tw-animate-css` untuk efek CSS sederhana. Lihat §5a |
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
    PG --> MO["components/motion/ (varian dan token gerak)"]
    CMP --> MO
    HK --> LIB["lib/ (compose canvas, hitung harga)"]
    SES --> DT["data/ (dummy: paket, frame, filter)"]
    LIB --> DT
```

| Lapisan | Boleh | **Tidak boleh** |
|---|---|---|
| `app/` halaman | Menyusun UI satu langkah, membaca dan mengubah sesi, navigasi | Menghitung harga atau mengolah canvas langsung |
| `components/` | Tampilan, interaksi UI, dan animasi | Mengakses sessionStorage atau data dummy langsung |
| `components/motion/` | Satu-satunya tempat varian, durasi, dan easing gerak didefinisikan | Logika sesi atau navigasi |
| `hooks/` | Mengelola kamera, timer, dan countdown | Navigasi antarhalaman |
| `session/` | Satu-satunya tempat yang membaca dan menulis `sessionStorage` | Logika tampilan, mengimpor `motion` |
| `lib/` | Fungsi murni: hitung total harga, gabungkan foto + frame + filter | Bergantung pada React atau `motion` |
| `data/` | Data dummy statis yang ditandai jelas sebagai placeholder | Logika apa pun |

**Alasan:** saat prototipe naik ke versi produksi, hanya `data/` (diganti panggilan API) dan sebagian `session/`
yang perlu berubah. Fungsi di `lib/` bisa dites unit tanpa browser.

### Struktur folder

```
photobooth/
├── src/
│   ├── app/
│   │   ├── template.tsx      # transisi masuk antar halaman (motion)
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
│   │   ├── ui/               # komponen shadcn
│   │   └── motion/           # varian dan token gerak (durasi, easing)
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

### Aturan Waktu Foto

Istilah mengikuti [GLOSSARY.md](../GLOSSARY.md): **Sesi** = satu kunjungan customer dari START sampai Selesai;
**Waktu Foto** = jatah waktu dari Paket untuk mengambil dan mengulang foto.

- Durasi Waktu Foto berasal dari **Paket yang dipilih** (nilai placeholder di `data/packages.ts`).
- Waktu Foto **mulai berjalan saat customer masuk `/foto`**, tidak sejak pembayaran, agar memilih frame dan filter
  tidak memakan waktu. Timer tampil di header hanya pada langkah Foto dan Preview.
- Selama waktu masih ada, customer bebas mengulang foto di layar preview.
- Saat waktu habis: slot yang sudah terisi memakai foto terakhirnya, slot yang masih kosong difoto otomatis,
  lalu alur lanjut ke cetak.

### Idle timeout

- **Paket** (sebelum bayar): tanpa sentuhan selama 60 detik, Sesi dihapus dan layar kembali ke START.
- **Selesai**: kembali ke START otomatis setelah 30 detik (design.md S-09), dan Sesi dihapus.
- Langkah setelah bayar **tidak** punya idle timeout, agar customer yang sudah membayar tidak kehilangan Sesinya.

### Kamera dan foto contoh

- Jalur utama memakai webcam sungguhan (`useCamera`).
- Jika webcam tidak ada atau izin ditolak, layar E-01 muncul dengan "Coba Lagi", "Hubungi operator", dan tombol
  demo **"Pakai foto contoh"** yang mengisi Slot dengan gambar placeholder, agar alur tetap bisa diselesaikan saat demo.

### Navigasi dan menu demo

- Alur customer **linear dan terjaga**: hanya Kembali/Lanjut. Halaman yang dibuka tanpa pilihan sebelumnya
  dialihkan ke langkah pertama yang belum diisi.
- **Menu demo tersembunyi** (tombol kecil di pojok) untuk lompat ke layar mana pun dengan data dummy default,
  termasuk state E-01 s.d. E-03. Menu ini hanya untuk review dan demo, bukan bagian alur customer.

### Simulasi pembayaran dan cetak

- `/bayar` menampilkan pilihan metode, total harga, dan QRIS dummy, lalu otomatis dianggap **berhasil** setelah
  jeda singkat.
- `/cetak` menampilkan status pencetakan sesuai jumlah lembar, lalu otomatis **berhasil**.
- Jalur gagal pembayaran (AC-03.4) dan printer (AC-08.4) **tidak disimulasikan** di prototipe ini.

---

## 5a. Animasi dan Gerak

**Library:** `motion` (`motion/react`) untuk gerak yang butuh state, urutan, atau orkestrasi. `tw-animate-css` dan
transition Tailwind untuk efek CSS sederhana (hover, press, fade kecil).

**Karakter gerak** (mengikuti mood "maison" di [design.md](./design.md)): tenang dan redam. Durasi 200–400 ms,
easing ease-out `[0.22, 1, 0.36, 1]`, **tanpa bounce atau overshoot**, tanpa gerak berulang yang mengganggu.
Satu-satunya momen dramatis: countdown dan shutter di layar Foto. Token durasi dan easing dicatat di design.md
dan diimplementasikan sekali di `components/motion/`.

**Momen yang dianimasikan** (prioritas saat waktu sempit: 5, 1, 7, 4):

| # | Momen | Gerak |
|---|---|---|
| 1 | Masuk halaman langkah | Fade + geser 8–12 px, via `app/template.tsx` |
| 2 | Pilih kartu (paket, frame, metode bayar) | Border double-rule dan tag "TERPILIH" muncul halus |
| 3 | Total harga berubah | Angka bergulir saat stepper Cetakan Tambahan diklik |
| 4 | Bayar | QR, lalu status menunggu, lalu ikon ceklis "Berhasil" tergambar |
| 5 | Foto | Angka 3-2-1 membesar lalu memudar; kilatan putih shutter; thumbnail jatuh ke slot strip |
| 6 | Preview | Hasil Akhir muncul seperti foto diletakkan di meja |
| 7 | Cetak | Hasil Akhir keluar perlahan dari slot printer; progress bar |
| 8 | START | Kolase photo strip melayang sangat pelan |
| 9 | Dialog error / Waktu Foto habis | Overlay fade, panel naik sedikit |

**Transisi halaman:** hanya animasi **masuk** lewat `app/template.tsx`. Animasi keluar antarhalaman tidak didukung
rapi oleh App Router, jadi sengaja tidak dipakai.

**Reduced motion:** aplikasi dibungkus `MotionConfig reducedMotion="user"`. Jika `prefers-reduced-motion` aktif,
gerak diganti fade instan; angka countdown tetap terlihat.

**Aturan:** `motion` hanya diimpor di `app/` dan `components/`. Varian dan token tidak boleh ditulis ulang di
halaman; selalu ambil dari `components/motion/`.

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

1. **Status penguasaan teknologi** (tabel di §2).

Sudah terjawab (07-12-2026): Waktu Foto mulai saat masuk `/foto` (§5); tenggat 9 Desember 2026 (§1);
idle timeout hanya di Paket dan Selesai (§5); animasi dengan `motion` (§5a).
