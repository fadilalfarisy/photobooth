# Wireframe: NgeCatat

**Status:** Draft · **Penulis:** [Nama kamu] · **Dibuat:** [DD-MM-YYYY]
**Dokumen terkait:** [PRD.md](./PRD.md) · [openapi.yaml](./openapi.yaml) · [ARCHITECTURE.md](./ARCHITECTURE.md)

> **Cara pakai template ini:** Ini versi ramping dari dokumen wireframe lengkap. Panduan (blockquote) dan contoh
> terisi memakai project fiktif "NgeCatat". Hapus panduan, ganti contoh dengan project kamu. Target: **3-4 halaman**.
>
> Wireframe di sini berupa **ASCII low-fidelity** agar langsung terbaca di GitHub dan mudah di-diff lewat Git.
> Untuk versi visual, gambar ulang di Excalidraw, Figma, atau Penpot, simpan di `docs/wireframes/`, lalu tautkan di sini.
> **Wireframe bukan desain visual.** Fokus pada apa yang ada di layar, urutannya, dan apa yang terjadi saat disentuh.
>
> **Aturan "satu fakta, satu rumah":** dokumen ini pemilik tunggal untuk **daftar layar, alur pengguna, dan
> pemetaan layar ke endpoint**. Pemetaan story → layar → endpoint hanya ada di §1 (tidak diulang di dokumen lain).
>
> **Yang sengaja dibuang dari versi lengkap:** daftar komponen (muncul sendiri saat coding), tabel responsif dan
> aksesibilitas (aksesibilitas jadi item di Definition of Done pada `ROADMAP.md`), microcopy, rencana uji usability
> panjang (jadi satu paragraf), pertanyaan terbuka (GitHub Issues), dan riwayat revisi (Git).
> Wireframe layar *Should* dan *Could* digambar **saat fiturnya akan dikerjakan**, bukan sekarang.

---

## 1. Inventaris Layar

> **Panduan:** Jembatan antara PRD (story) dan API (endpoint). Tabel ini juga alat cek:
> setiap story Must harus punya layar, dan setiap layar harus punya sumber data.

| ID | Layar | Story | Prio | Endpoint utama | Digambar |
|---|---|---|---|---|---|
| W-01 | Login / Daftar | US-01 | Must | `POST /auth/login`, `POST /auth/register` | Ya (Daftar = Login + kolom Nama) |
| W-02 | Beranda | US-04 | Must | `GET /dashboard/summary`, `GET /transactions?limit=5` | Ya |
| W-03 | Catat Transaksi | US-02 | Must | `GET /categories`, `POST /transactions`, `POST /categories` | Ya |
| W-04 | Atur Budget | US-03 | Must | `GET /budgets/{y}/{m}`, `PUT /budgets/{y}/{m}` | Ya |
| W-05 | Riwayat | US-06 | Should | `GET /transactions` (filter + pagination) | Saat dikerjakan |
| W-06 | Ubah / Hapus Transaksi | US-05 | Should | `PATCH`, `DELETE /transactions/{id}` | Saat dikerjakan |
| W-07 | Grafik Kategori | US-07 | Could | `GET /dashboard/summary` (`byCategory`) | Nanti |

---

## 2. Peta Navigasi

> **Panduan:** Bagaimana pengguna berpindah antar layar. Untuk 3 tujuan utama, bottom navigation paling
> nyaman dijangkau ibu jari.

```mermaid
flowchart TD
    L["W-01 Login / Daftar"] -->|berhasil| D

    subgraph Nav["Bottom navigation"]
        D["W-02 Beranda"]
        H["W-05 Riwayat"]
        B["W-04 Budget"]
    end

    D -->|"tombol + Catat"| A["W-03 Catat Transaksi"]
    A -->|simpan| D
    H -->|"ketuk item"| E["W-06 Ubah / Hapus"]
    E -->|simpan atau hapus| H
    D -->|"Lihat semua"| H
    D -->|"Atur budget (state kosong)"| B
```

---

## 3. Alur Kritis

> **Panduan:** Gambarkan alur terpenting **beserta jumlah langkahnya**, lalu bandingkan dengan acceptance criteria
> di PRD. Jika tidak memenuhi, rancang ulang layoutnya sekarang.

```mermaid
flowchart LR
    S(["Buka aplikasi<br/>(sudah login)"]) --> D["Beranda"]
    D -->|"Ketuk + Catat"| F["Form terbuka<br/>tanggal dan jenis sudah terisi"]
    F -->|"Langkah 1: ketik nominal"| K["Pilih kategori"]
    K -->|"Langkah 2: ketuk kategori"| P["Simpan"]
    P -->|"Langkah 3: ketuk Simpan"| D2["Kembali ke Beranda<br/>angka diperbarui"]
```

**Cek terhadap PRD (AC-02.4):** dari form terbuka sampai tersimpan = **3 langkah**. Memenuhi.
Tanggal (default hari ini) dan jenis (default pengeluaran) tidak perlu disentuh pada kasus umum.

**Alur hari pertama:** Daftar → Beranda (state kosong) → Atur budget → kembali ke Beranda → catat transaksi pertama.

---

## 4. Wireframe Layar Must

> **Panduan:** Untuk tiap layar: gambar, lalu 3-4 poin tentang tujuan, data, dan interaksi. Legenda:
> `[ Tombol ]` tombol, `[____]` input, `( Chip )` pilihan, `<` kembali, `v` dropdown.

### W-01 Login (US-01)

```text
┌──────────────────────────────────┐
│                                  │
│                                  │
│            NgeCatat              │
│    Catat pengeluaran, cepat.     │
│                                  │
│  Email                           │
│  [______________________________]│
│                                  │
│  Password                        │
│  [______________________________]│
│                                  │
│  [           Masuk            ]  │
│                                  │
│  Belum punya akun? Daftar        │
│                                  │
└──────────────────────────────────┘
```

- **Tujuan:** masuk secepat mungkin. Sukses → W-02. Gagal → pesan "Email atau password salah." di atas form.
- **Interaksi:** `Masuk` memanggil `POST /auth/login`. Tidak ada "lupa password" di MVP (non-goal).

### W-02 Beranda (US-04)

```text
┌──────────────────────────────────┐
│  NgeCatat                  [Menu]│
│                                  │
│  < November 2026 >               │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Boleh dihabiskan hari ini    │ │
│ │                              │ │
│ │       Rp 48.181              │ │
│ │                              │ │
│ │ Jatah 63.181 - pakai 15.000  │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Terpakai    Rp   820.000     │ │
│ │ Budget      Rp 1.500.000     │ │
│ │ [########----------]  55%    │ │
│ │ Sisa bulan  Rp   680.000     │ │
│ └──────────────────────────────┘ │
│                                  │
│  Transaksi terbaru    Lihat semua│
│  Makan siang warteg     -15.000  │
│  Ojek ke kampus         -12.000  │
│  Kos (bulanan)         -600.000  │
│                                  │
│                  [ + Catat ]     │
│                                  │
│ ──────────────────────────────── │
│  [Beranda]  [Riwayat]  [Budget]  │
└──────────────────────────────────┘
```

- **Tujuan:** menjawab *"hari ini masih boleh habis berapa?"* dalam sekali lihat.
  Angka terbesar adalah `todayRemaining`. Rincian bulanan lebih kecil. Tombol `+ Catat` paling mencolok.
- **Data:** `GET /dashboard/summary` untuk angka, `GET /transactions?limit=5` untuk daftar terbaru.
  Persentase dan lebar progress bar dihitung di klien dari `totalExpense / budget`.
- **Interaksi:** `< >` pindah bulan, `Lihat semua` → W-05, `+ Catat` → W-03.

### W-03 Catat Transaksi (US-02)

```text
┌──────────────────────────────────┐
│  <  Catat Transaksi              │
│                                  │
│  [ Pengeluaran ]   Pemasukan     │
│                                  │
│  Nominal                         │
│  Rp [________________________]   │
│                                  │
│  Kategori                        │
│  (Makan) (Transport) (Kos)       │
│  (Hiburan) (Lainnya) (+ Baru)    │
│                                  │
│  Tanggal                         │
│  [ Hari ini                 v ]  │
│                                  │
│  Catatan (opsional)              │
│  [______________________________]│
│                                  │
│  [           Simpan           ]  │
│                                  │
└──────────────────────────────────┘
```

- **Tujuan:** input tercepat. Fokus otomatis ke **Nominal** dengan keyboard numerik.
  Default: jenis = Pengeluaran, tanggal = hari ini.
- **Interaksi:** `Simpan` → `POST /transactions`, lalu kembali ke W-02 dengan angka sudah diperbarui.
  `(+ Baru)` membuat kategori dari form ini dan **otomatis memilihnya** setelah dibuat.
- **Validasi:** error ditampilkan **di bawah kolomnya**. Pilihan tanggal tidak boleh lebih dari 1 hari ke depan (AC-02.5).
  Nominal diformat otomatis dengan pemisah ribuan.

### W-04 Atur Budget (US-03)

```text
┌──────────────────────────────────┐
│  Budget Bulanan                  │
│                                  │
│  < November 2026 >               │
│                                  │
│  Budget bulan ini                │
│  Rp [1500000_________________]   │
│                                  │
│  Terpakai sejauh ini             │
│  Rp 820.000  (55%)               │
│                                  │
│  [           Simpan           ]  │
│                                  │
│ ──────────────────────────────── │
│  [Beranda]  [Riwayat]  [Budget]  │
└──────────────────────────────────┘
```

- **Data:** `GET /budgets/{y}/{m}`. Respons **404 berarti belum diatur**, tampilkan form kosong, bukan error (AC-03.2).
- **Interaksi:** `Simpan` → `PUT /budgets/{y}/{m}` (idempoten). "Terpakai sejauh ini" ditampilkan sebagai konteks.

---

## 5. State Khusus

> **Panduan:** Layar tidak selalu berisi data sempurna. Rancang **kosong, error, dan kondisi ekstrem** sejak awal.
> Wireframe yang hanya menggambar jalur sukses belum selesai.

**Belum ada budget atau transaksi** (AC-03.2, AC-04.4):

```text
┌──────────────────────────────────┐
│  NgeCatat                  [Menu]│
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Budget bulan ini belum       │ │
│ │ diatur.                      │ │
│ │                              │ │
│ │ [   Atur budget sekarang   ] │ │
│ └──────────────────────────────┘ │
│                                  │
│  Belum ada transaksi.            │
│  Tekan [ + Catat ] untuk mulai.  │
│                                  │
│                                  │
│ ──────────────────────────────── │
│  [Beranda]  [Riwayat]  [Budget]  │
└──────────────────────────────────┘
```

**Melebihi budget** (AC-04.3):

```text
┌──────────────────────────────────┐
│  NgeCatat                  [Menu]│
│                                  │
│ ┌──────────────────────────────┐ │
│ │ ! Melebihi budget bulan ini  │ │
│ │                              │ │
│ │     -Rp 120.000              │ │
│ │                              │ │
│ │ Kurangi belanja bulan ini.   │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Terpakai    Rp 1.620.000     │ │
│ │ Budget      Rp 1.500.000     │ │
│ │ [####################] 108%  │ │
│ └──────────────────────────────┘ │
│                                  │
│                                  │
│ ──────────────────────────────── │
│  [Beranda]  [Riwayat]  [Budget]  │
└──────────────────────────────────┘
```

| Situasi | Perilaku |
|---|---|
| Loading | Kerangka abu-abu (skeleton) di tempat kartu, bukan layar kosong |
| Gagal memuat | Pesan ramah + tombol `Coba lagi`. Tidak menampilkan detail teknis |
| Server lambat (cold start hosting gratis) | Setelah 3 detik tampilkan "Menyiapkan server, mohon tunggu sebentar..." |
| Sesi habis (401) | Arahkan ke Login |
| Menyimpan | Tombol `Simpan` dinonaktifkan selama proses, mencegah transaksi ganda |

---

## 6. Cross-check ke API dan PRD

> **Panduan:** Ini langkah **paling berharga** di dokumen ini. Telusuri setiap layar: **setiap angka dan daftar
> di layar harus punya sumber data di API**, dan perilaku layar harus sesuai acceptance criteria.
> Temuan di sini murah diperbaiki sekarang dan mahal diperbaiki setelah coding. Catat temuan beserta
> keputusannya, karena ini bahan cerita proses yang kuat untuk portofolio.

| Layar | Kebutuhan data | Sumber di API | Status |
|---|---|---|---|
| W-01 | Login, daftar | `POST /auth/login`, `/auth/register` | Tercukupi |
| W-02 | Angka utama "hari ini" | `todayRemaining` di `/dashboard/summary` | Tercukupi (lihat F-01) |
| W-02 | Rincian bulan, 5 transaksi terbaru | `/dashboard/summary`, `GET /transactions?limit=5` | Tercukupi |
| W-03 | Kategori, simpan, buat kategori baru | `GET /categories`, `POST /transactions`, `POST /categories` | Tercukupi |
| W-04 | Budget atau kondisi belum diatur | `GET /budgets/{y}/{m}` (404 = belum diatur) | Tercukupi |
| Menu | Nama pengguna, logout | `GET /auth/me`. Logout = hapus token di klien (JWT stateless) | Tercukupi |

**Temuan dan keputusan:**

| ID | Temuan | Keputusan | Status |
|---|---|---|---|
| F-01 | Rumus awal `dailyAllowance = (budget − totalExpense) ÷ daysLeft` ikut turun tiap kali pengguna mencatat belanja hari ini, padahal yang ditanyakan pengguna adalah "hari ini *masih boleh* habis berapa?" | Server mengembalikan `todayRemaining = dailyAllowance − todayExpense`, dengan `dailyAllowance` dihitung dari pengeluaran **sebelum** hari ini | Selesai: PRD AC-04.1, `openapi.yaml` |
| F-02 | API menolak tanggal lebih dari 1 hari ke depan, jadi date picker harus membatasi pilihan yang sama | Batasi di form W-03 | Diterapkan saat coding |
| F-03 | Kategori baru dibuat dari dalam form transaksi | Endpoint sudah ada. Kategori baru langsung terpilih | Diterapkan saat coding |
| F-04 | "Hari ini" menurut database (UTC) berbeda dengan pengguna di WIB pada pukul 00.00-07.00 | Server menentukan tanggal di zona `Asia/Jakarta` | Selesai: `erd.md` (keputusan 7), `openapi.yaml` |

---

## 7. Uji Usability Singkat

> **Panduan:** Uji dengan **3-5 orang** sebelum coding (teman atau keluarga yang cocok dengan persona). Jangan menjelaskan
> cara pakai. Cukup amati di mana mereka ragu. Cara termurah: tampilkan wireframe di HP dan pindahkan gambarnya
> secara manual saat mereka mengetuk (*paper prototype*).

Beri satu per satu dan catat waktu serta hambatan: **(1)** "Kamu baru makan siang Rp15.000, catat itu." **(2)** "Cari tahu berapa
yang masih boleh kamu habiskan hari ini." **(3)** "Atur uang bulananmu jadi Rp1.500.000." Targetnya: tugas 1 selesai di bawah 10 detik,
dan tugas 2 ditemukan tanpa bantuan. Catat hasil dan perbaikannya di bawah:

| Tugas | Waktu / hambatan | Perbaikan |
|---|---|---|
| 1. Catat transaksi | | |
| 2. Temukan angka hari ini | | |
| 3. Atur budget | | |
