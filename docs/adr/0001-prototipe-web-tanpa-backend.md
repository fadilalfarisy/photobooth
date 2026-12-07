# ADR-0001: Membangun prototipe sebagai web app statis tanpa backend

- **Status:** Diusulkan
- **Tanggal:** 07-12-2026
- **Terkait:** [PRD.md](../PRD.md) (Sistem Photobooth Self-Service, Bagian 2 dan 4) · [ARCHITECTURE.md](../ARCHITECTURE.md) §1, §3, §8

## Konteks

- Tujuan tahap ini adalah **memvalidasi alur dan interaksi** self-service (US-01 s.d. US-09), bukan sistem produksi.
- PRD menargetkan software yang terhubung ke kamera, printer, dan pembayaran QRIS/transfer, serta tetap berjalan
  tanpa internet. Kebutuhan ini mengarah ke aplikasi dengan akses perangkat dan penyimpanan lokal.
- **Perangkat booth final belum ditentukan** (laptop, tablet, jenis kamera, dan printer masih pertanyaan terbuka di PRD).
- Proyek dikerjakan solo developer; tenggat belum ditentukan.
- Prototipe perlu mudah dicoba orang lain (calon penguji) tanpa instalasi.

## Opsi yang Dipertimbangkan

### Opsi A: Web app statis tanpa backend (data dummy, pembayaran dan cetak disimulasikan)
- Kelebihan: paling cepat dibangun; bisa dibagikan lewat link; jalan di laptop maupun tablet; tidak terikat perangkat
  yang belum dipilih; webcam bisa dipakai lewat `getUserMedia`.
- Kekurangan: tidak bisa memvalidasi printer, payment gateway, unduh softcopy, mode offline, maupun backup lokal.

### Opsi B: Web app + backend (API, database, penyimpanan cloud)
- Kelebihan: QR bisa mengarah ke halaman unduh sungguhan (AC-09.2); riwayat transaksi tersimpan (AC-03.5).
- Kekurangan: jauh lebih lama untuk solo developer; integrasi payment gateway dan penyimpanan belum diputuskan;
  tetap tidak menyelesaikan akses printer dan mode offline.

### Opsi C: Aplikasi desktop (mis. Electron atau Tauri)
- Kelebihan: paling dekat dengan tujuan teknis PRD: akses printer langsung, simpan foto ke disk, berjalan offline.
- Kekurangan: pilihan ini bergantung pada perangkat booth yang belum ditentukan; harus diinstal untuk dicoba;
  usaha awal lebih besar padahal yang ingin divalidasi baru alurnya.

## Keputusan

Kita memilih **Opsi A: web app statis tanpa backend**, karena tujuan tahap ini hanya memvalidasi alur, dan perangkat
booth belum ditentukan sehingga berinvestasi pada backend atau aplikasi desktop terlalu dini.

## Konsekuensi

- **Positif:** iterasi alur cepat; demo cukup lewat link Vercel; semua data dummy terpusat di `data/` sehingga bisa
  diganti panggilan API nanti tanpa mengubah halaman.
- **Negatif / trade-off yang diterima:**
  - AC berikut **tidak terpenuhi** di prototipe: AC-03.3 s.d. AC-03.5 (verifikasi dan riwayat pembayaran),
    AC-08.4 (gangguan printer), AC-09.2 (halaman unduh), AC-09.4 (upload ulang saat offline).
  - Browser tidak bisa mencetak diam-diam ke printer tertentu; cetak hanya simulasi.
  - Kualitas foto terbatas webcam, bukan kamera booth sungguhan.
  - Bila nanti pindah ke aplikasi desktop, lapisan `session/`, kamera, dan cetak kemungkinan ditulis ulang.
- **Pekerjaan lanjutan:** semua layar simulasi diberi penanda jelas bahwa pembayaran dan cetak bukan sungguhan.

## Kapan Ditinjau Ulang

- Saat perangkat booth, kamera, dan printer final sudah ditentukan.
- Saat pembayaran sungguhan (payment gateway QRIS) atau halaman unduh softcopy perlu diuji.
- Saat alur prototipe sudah divalidasi penguji dan proyek naik ke versi produksi.
