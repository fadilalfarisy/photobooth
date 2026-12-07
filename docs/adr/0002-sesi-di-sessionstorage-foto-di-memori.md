# ADR-0002: Menyimpan pilihan sesi di sessionStorage dan foto hanya di memori

- **Status:** Diusulkan
- **Tanggal:** 07-12-2026
- **Terkait:** [PRD.md](../PRD.md) (AC-08.4, AC-09.4) · [ARCHITECTURE.md](../ARCHITECTURE.md) §6 · [ADR-0001](./0001-prototipe-web-tanpa-backend.md)

## Konteks

- Prototipe tidak punya backend ([ADR-0001](./0001-prototipe-web-tanpa-backend.md)), jadi semua state sesi ada di browser.
- Booth berjalan sebagai kiosk: tab hampir tidak pernah ditutup, dan customer berikutnya memakai layar yang sama.
  Data customer sebelumnya **tidak boleh** terlihat.
- Pilihan sesi (langkah aktif, paket, jumlah cetak, frame, filter) kecil dan sebaiknya bertahan saat refresh,
  agar customer yang sudah "membayar" tidak kembali ke awal.
- Foto berukuran sekitar 0,3–1 MB per gambar (base64); storage browser dibatasi sekitar 5 MB.
- PRD meminta hasil foto tidak hilang saat terjadi gangguan (AC-08.4, AC-09.4).

## Opsi yang Dipertimbangkan

### Opsi A: Pilihan di `sessionStorage`, foto di memori (React state)
- Kelebihan: pilihan bertahan saat refresh; tidak ada risiko melewati kuota; foto otomatis hilang dari perangkat;
  paling sederhana.
- Kekurangan: foto hilang saat refresh atau crash.

### Opsi B: Semua, termasuk foto, di `sessionStorage` / `localStorage`
- Kelebihan: foto bertahan saat refresh.
- Kekurangan: 3–4 foto plus hasil komposisi bisa melewati kuota ~5 MB; `localStorage` bertahan setelah tab ditutup,
  sehingga risiko kebocoran ke customer berikutnya lebih besar.

### Opsi C: Pilihan di `sessionStorage`, foto di IndexedDB
- Kelebihan: kapasitas besar; foto bertahan saat refresh; paling dekat dengan tujuan AC-08.4.
- Kekurangan: data bertahan sampai dihapus eksplisit, jadi kegagalan pembersihan langsung jadi masalah privasi;
  kode lebih banyak (API asinkron) untuk manfaat yang belum diuji di prototipe.

## Keputusan

Kita memilih **Opsi A**, karena prototipe memprioritaskan privasi antar-customer dan kesederhanaan, sementara
kehilangan foto saat refresh hanya merugikan satu sesi uji dan bisa diulang.

## Konsekuensi

- **Positif:** tidak ada foto customer yang tertinggal di perangkat; tidak ada error kuota storage.
- **Negatif / trade-off yang diterima:** refresh atau crash di tengah sesi menghapus foto, sehingga customer harus
  foto ulang. Ini **menyimpang dari semangat AC-08.4 dan AC-09.4** dan diterima hanya untuk prototipe.
- **Pekerjaan lanjutan:**
  - Hanya modul `session/` yang boleh membaca dan menulis `sessionStorage`.
  - Saat kembali ke START dari `/selesai`, `sessionStorage` dan state foto **wajib** dikosongkan.
  - Jika halaman foto/preview dibuka setelah refresh dan foto kosong, arahkan kembali ke `/foto`, bukan error.

## Kapan Ditinjau Ulang

- Saat simulasi gagal cetak (AC-08.4) mulai dibuat, karena foto harus bertahan untuk cetak ulang.
- Saat refresh atau crash di tengah sesi ternyata sering terjadi selama uji coba.
- Saat naik ke versi produksi (penyimpanan lokal di aplikasi booth atau upload ke cloud).
