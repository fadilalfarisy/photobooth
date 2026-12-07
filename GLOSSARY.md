# Photobooth Self-Service

Bahasa bersama untuk photobooth kiosk tempat customer menyelesaikan seluruh proses foto sendiri: memilih paket,
membayar, memilih frame dan filter, berfoto, mencetak, lalu mengambil softcopy.

## Orang

**Customer**:
Pengunjung acara yang memakai booth secara mandiri dari START sampai Selesai.
_Avoid_: tamu, user, pengguna

**Operator**:
Petugas di lokasi yang hanya turun tangan saat terjadi gangguan (kamera, pembayaran, printer).
_Avoid_: admin, kru

**Admin**:
Pemilik atau pengelola booth yang mengatur paket, harga, frame, dan filter, serta melihat laporan.
_Avoid_: operator, owner

## Sesi dan waktu

**Sesi**:
Satu kunjungan customer, dari menekan Mulai di START sampai kembali ke START. Semua pilihan dan foto milik satu Sesi.
_Avoid_: transaksi, order

**Waktu Foto**:
Jatah waktu dari Paket untuk mengambil dan mengulang foto, dimulai saat customer masuk ke langkah Foto.
_Avoid_: durasi sesi, timer sesi

## Pilihan customer

**Paket**:
Pilihan layanan yang menentukan harga dasar, jumlah Cetakan yang sudah termasuk, dan lama Waktu Foto.
_Avoid_: plan, tier

**Cetakan**:
Satu lembar fisik hasil foto. Paket sudah termasuk 2 Cetakan; lembar di atasnya adalah **Cetakan Tambahan** yang dibayar per lembar.
_Avoid_: print, salinan

**Frame**:
Desain bingkai yang menentukan tata letak hasil akhir dan jumlah foto yang diambil dalam satu Sesi.
_Avoid_: template, bingkai, layout

**Slot**:
Satu tempat foto di dalam Frame. Jumlah Slot sama dengan jumlah foto yang diambil.
_Avoid_: kotak, posisi foto

**Filter**:
Gaya warna yang sama di live view dan di hasil akhir.
_Avoid_: efek, preset

## Hasil

**Hasil Akhir**:
Gabungan semua foto, Frame, dan Filter menjadi satu gambar yang dicetak dan dijadikan Softcopy.
_Avoid_: komposisi, output, foto jadi

**Ulangi**:
Mengambil ulang foto untuk satu Slot selama Waktu Foto masih ada.
_Avoid_: retake, foto ulang

**Softcopy**:
Salinan digital Hasil Akhir yang diambil customer lewat QR code di HP.
_Avoid_: file digital, download

**Simulasi**:
Bagian prototipe yang meniru proses sungguhan tanpa benar-benar terjadi (pembayaran, pencetakan) dan wajib ditandai di layar.
_Avoid_: mock, palsu
