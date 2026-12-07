# **Product Requirements Document (PRD): Software Photobooth**

Informasi dasar

* **Nama produk/sistem:** Software Photobooth  
* **Nama pengisi dan peran:**  
1. Ghina as CEO  
2. Fitri as CMO  
3. Viona as CFO  
4. Indah COO  
* **Tanggal pengisian:** Wednesday, 2 December 2026

## **1\. Masalah**

Operator *photobooth* di acara kampus maupun komunitas sering mengalami kesulitan dalam mengatur proses foto, memilih *frame*, mencetak foto, dan mengirimkan *softcopy* kepada tamu. Hal ini biasanya terjadi karena proses tersebut masih menggunakan beberapa aplikasi yang berbeda atau *software* yang kurang stabil dan sulit digunakan saat acara sedang ramai.

Akibatnya, proses pelayanan menjadi lebih lama, antrean tamu menumpuk, dan tamu harus menunggu lebih lama untuk mendapatkan hasil foto mereka. Kondisi ini tentu dapat mengurangi kenyamanan dan kepuasan tamu selama acara berlangsung.

### **Bukti bahwa masalah ini nyata**

* Berdasarkan pengalaman atau mengamati *booth* yang sudah pernah kami lihat, keterlambatan pada satu proses saja dapat membuat antrian semakin panjang.  
* Customer terkadang harus menunggu atau bertanya kembali karena *softcopy* foto belum bisa diterima dengan cepat.  
* Operator membutuhkan waktu tambahan untuk mengganti desain *frame*, mengatur foto, dan memastikan proses pencetakan berjalan dengan baik.  
* Penggunaan beberapa aplikasi atau pemindahan file secara manual membuat pekerjaan operator menjadi kurang praktis, terutama ketika jumlah tamu sedang banyak.

### **Pengguna target**

•         Pengguna utama:   
Siti, 20 tahun, seorang mahasiswa yang bertugas sebagai operator *photobooth* di acara kampus atau komunitas. Ia menggunakan layar komputer untuk mengatur proses foto, memilih *frame*, mencetak foto, dan mengirimkan hasil foto kepada tamu. Ia membutuhkan sistem yang mudah digunakan, cepat, dan tidak mudah mengalami *error* agar antrean tetap berjalan lancar.

•         Pengguna lain:

**Customer at Event:** Ingin mendapatkan hasil foto dengan cepat dan mengunduh *softcopy* melalui HP dengan mudah.

**Admin atau pemilik *booth*:** Ingin mengatur desain *frame*, melihat jumlah sesi foto, dan menyimpan seluruh hasil foto setelah acara selesai, ada hasil pengeluaran dan pendapatan melalui excel / spreadsheet.

## **2\. Tujuan dan Non-Goals**

Tujuan produk (terukur):

* Proses dari foto selesai hingga siap ditampilkan atau dicetak membutuhkan waktu maksimal 10 detik.  
* Tamu dapat membuka dan mengunduh *softcopy* foto dalam waktu kurang dari 1 menit setelah sesi foto selesai.  
* Tingkat kegagalan saat mencetak atau menyimpan foto akibat masalah aplikasi berada di bawah 2% selama pengujian atau acara berlangsung.

Tujuan teknis dan operasional:

* Aplikasi dapat dijalankan melalui layar sentuh / tab dan terhubung dengan kamera serta *printer* yang sesuai.  
* Semua hasil foto tersimpan secara otomatis di laptop sebagai cadangan. Jika internet tersedia, foto juga dapat diunggah agar tamu bisa mengakses *softcopy*.  
* Desain *frame* dan folder penyimpanan foto dapat diatur dengan mudah untuk setiap acara.  
* Sistem pembayaran otomatis seperti QRIS.

Non-goals:

* Saat ini belum prioritaskan untuk sistem booking online  
* Aplikasi khusus untuk HP customer. Tamu cukup mengakses foto melalui *link* atau QR code di *browser* HP.  
* Fitur edit foto yang terlalu kompleks, seperti menghaluskan wajah secara mendalam, menghapus latar belakang, atau menggunakan filter AI yang berat.  
* Pengelolaan beberapa cabang *photobooth* secara langsung dalam satu sistem.

## **3\. User Stories dan Prioritas**

| ID | User Story | Prioritas |
| :---: | ----- | :---: |
| US-01 | Sebagai operator *booth*, saya ingin memulai sesi foto dan melihat tampilan kamera secara langsung agar tamu bisa mengatur posisi dan gaya sebelum difoto. | Must  |
| US-02 | Sebagai operator *booth*, saya ingin foto langsung menggunakan *frame* yang sudah dipilih agar hasilnya sesuai dengan tema acara. |  Must |
| US-03 | Sebagai operator *booth*, saya ingin mengirim foto ke *printer* hanya dengan satu klik agar proses cetak lebih cepat. | Must  |
| US-04 | Sebagai tamu acara, saya ingin mengunduh foto melalui *link* atau QR code agar bisa menyimpan hasilnya di HP. | Must |
| US-05 | Sebagai admin *booth*, saya ingin menambahkan dan mengatur desain *frame* sebelum acara dimulai agar semuanya sudah siap digunakan. |  Should |
| US-06 | Sebagai operator *booth*, saya ingin melihat kembali foto dari sesi sebelumnya dan mencetaknya ulang jika diperlukan. | Should |
| US-07 | Sebagai admin *booth*, saya ingin melihat jumlah sesi foto dalam satu acara agar bisa mengevaluasi hasil kegiatan. | Could |
| US-08 | Sebagai tamu acara, saya ingin menambahkan stiker atau tulisan sendiri sebelum foto dicetak agar hasilnya lebih personal. | Won’t |

## **4\. Acceptance Criteria (Fitur Must)**

### **US-01 Memulai Sesi Foto dan Live View**

* **AC-01.1:** Ketika kamera sudah terhubung dan sesi dimulai, tampilan kamera langsung muncul di layar. Sistem juga menampilkan hitungan mundur sebelum foto diambil.  
* **AC-01.2:** Jika kamera tidak terhubung atau kabel terlepas, aplikasi menampilkan pesan kesalahan yang jelas dan tidak menyebabkan aplikasi berhenti atau mengalami *crash*.

### **US-02 Menggunakan Template Frame**

* **AC-02.1:** Setelah foto diambil, sistem secara otomatis menggabungkan foto dengan desain *frame* yang sudah dipilih sesuai posisi yang telah diatur.  
* **AC-02.2:** Jika file *frame* rusak atau tidak bisa digunakan, sistem memberikan pemberitahuan dan menyediakan pilihan untuk mengganti *frame* atau menyimpan foto tanpa *frame*.

### **US-03 Mencetak Foto**

* **AC-03.1:** Ketika operator menekan tombol cetak, foto langsung masuk ke antrean *printer* yang dipilih. Sistem juga menampilkan status proses pencetakan.  
* **AC-03.2:** Jika *printer* tidak terhubung, kehabisan kertas, atau mengalami masalah tinta, sistem memberikan pemberitahuan. Namun, foto tetap tersimpan di laptop.

### **US-04 Mengakses dan Mengunduh Softcopy**

* **AC-04.1:** Setelah foto selesai diproses, sistem menghasilkan *link* atau QR code yang bisa dibuka melalui *browser*HP. Tamu dapat mengunduh foto dengan kualitas sesuai pengaturan.  
* **AC-04.2:** Jika internet terputus, foto tetap tersimpan di laptop. Ketika koneksi kembali tersedia, sistem akan mencoba mengunggah foto secara otomatis.

## **5\. Kebutuhan Non-Fungsional**

| Aspek | Target | Cara memeriksa |
| ----- | :---- | :---- |
|  Performa |  Proses pengambilan foto hingga hasilnya muncul dengan *frame* membutuhkan waktu rata-rata kurang dari 5 detik. |  Mengukur waktu menggunakan *stopwatch* selama 10 kali percobaan. |
|  Keamanan dan Privasi |  Menu pengaturan hanya bisa diakses oleh admin atau operator yang memiliki PIN atau akun. *Link* foto tamu hanya menampilkan foto dari sesi terkait. |  Mencoba membuka menu pengaturan tanpa akses dan memeriksa keamanan *link* foto. |
|  Perangkat |  Aplikasi dapat berjalan dengan baik di laptop Windows atau macOS sesuai spesifikasi yang ditentukan. Halaman *softcopy*juga nyaman dibuka melalui HP. |  Mencoba aplikasi di laptop dan membuka halaman foto melalui HP dengan lebar layar minimal 360 px. |
| Penggunaan Tanpa Internet | Fitur utama seperti foto, pemasangan *frame*, penyimpanan, dan pencetakan tetap bisa digunakan tanpa koneksi internet. | Mematikan internet dan mencoba seluruh proses foto hingga cetak. |
| Kualitas dan Pemeliharaan | Susunan file dan pengaturan *frame* dibuat rapi serta dilengkapi dokumentasi agar mudah diperbaiki atau diperbarui. | Memeriksa kode program, dokumentasi, dan panduan penggunaan aplikasi. |

## **6\. Ukuran Keberhasilan**

| Ukuran | Target | Cara mengukur |
| :---: | ----- | ----- |
|  Penyelesaian Fitur Utama |  Seluruh fitur dengan prioritas *Must* berhasil dibuat dan memenuhi kriteria pengujian. |  Melakukan pengujian berdasarkan daftar *acceptance criteria* pada bagian 4\. |
|  Kecepatan Proses Foto |  Rata-rata waktu dari sesi foto hingga hasil siap dicetak atau dikirim maksimal 15 detik. |  Mengukur waktu penggunaan aplikasi bersama 3–5 calon operator. |
| Kesiapan Aplikasi | Aplikasi dapat digunakan dengan foto uji coba dan sudah memiliki panduan penggunaan singkat. | Melakukan simulasi penggunaan aplikasi dari awal hingga akhir. |
| Kepuasan Pengguna | Minimal 80% dari penguji atau operator merasa aplikasi lebih praktis dibandingkan cara yang sebelumnya digunakan. | Mengumpulkan penilaian melalui kuesioner atau masukan langsung setelah pengujian. |

## **7\. Asumsi dan Risiko**

Asumsi:

* Komputer / layar tab yang digunakan memiliki spesifikasi yang cukup untuk menjalankan aplikasi, kamera, dan proses pengolahan foto.  
* Jenis kamera dan *printer* yang akan digunakan sudah ditentukan sebelum proses pengembangan dimulai.  
* Tamu bersedia memindai QR code atau membuka *link* website untuk mengunduh hasil foto.

| Risiko | Dampak | Mitigasi |
| ----- | ----- | ----- |
|  Kamera atau *printer* tidak cocok dengan sistem aplikasi. |  Proses pengambilan atau pencetakan foto bisa terganggu saat acara berlangsung. |  Melakukan pengujian kamera dan *printer* sejak awal pengembangan. |
|  Terlalu banyak fitur tambahan selama proses pembuatan. |  Pengerjaan aplikasi menjadi lebih lama dan fitur utama berisiko tidak selesai tepat waktu. |  Tetap fokus pada fitur prioritas *Must* dan menyimpan ide tambahan untuk pengembangan berikutnya. |
|  Koneksi internet di lokasi acara tidak stabil atau terputus. |  Tamu tidak bisa langsung mengakses *softcopy* melalui QR code atau *link*. |  Menyimpan semua foto di laptop dan mengatur sistem agar foto dapat diunggah kembali ketika internet tersedia. |
| Desain *frame* atau informasi perangkat terlambat diberikan. | Proses pembuatan dan pengujian aplikasi menjadi tertunda. | Menentukan batas waktu pengumpulan desain *frame* dan informasi perangkat sejak awal. |

## **8\. Tautan ke Keputusan dan Pekerjaan**

* Pengambil keputusan akhir: …  
* Materi pendukung yang bisa dibagikan:  
* Tenggat penting: Rabu, 9 Desember 2026  
* Pertanyaan terbuka:   
1. Apa merek dan tipe kamera serta *printer* yang akan digunakan?  
2. Apakah tamu cukup menerima foto melalui QR code atau *link* masing-masing, atau perlu tersedia satu galeri foto untuk seluruh acara?  
3. Siapa yang akan mengelola penyimpanan online (*cloud*) jika fitur pengiriman *softcopy* menggunakan internet?

**Kurang dari 5 detik:** Foto selesai diambil hingga hasil dengan *frame* muncul.

**Maksimal 10 detik:** Foto selesai diproses hingga siap ditampilkan atau dicetak.

**Maksimal 15 detik:** Keseluruhan alur sesi foto hingga siap dicetak atau dikirim.

**Dokumen Kebutuhan Produk**

Sistem Photobooth Self-Service

# **Bagian 1 — Masalah**

Customer yang menggunakan layanan photobooth sering membutuhkan bantuan operator untuk melakukan proses pemilihan paket, pembayaran, pengaturan frame, pengambilan foto, hingga pencetakan hasil foto. Hal ini membuat proses penggunaan photobooth masih bergantung pada kehadiran operator dan dapat menyebabkan antrean ketika jumlah pengunjung sedang ramai.

Oleh karena itu, dibutuhkan sistem photobooth self-service yang dapat memandu customer melalui setiap tahapan secara otomatis menggunakan instruksi pada layar. Dengan demikian, customer dapat menyelesaikan seluruh proses secara mandiri tanpa perlu bantuan operator, sehingga pelayanan menjadi lebih praktis dan efisien.

## **Pengguna Target**

**Pengguna utama — Customer**

Pengunjung event yang ingin menggunakan layanan photobooth secara mandiri. Customer menggunakan layar sentuh yang tersedia pada mesin untuk memilih paket foto, melakukan pembayaran, memilih frame dan filter, mengambil foto, hingga mendapatkan hasil cetak dan softcopy.

**Pengguna lainnya — Admin atau pemilik photobooth**

Pihak yang bertanggung jawab mengelola operasional photobooth, seperti mengatur harga, jumlah cetakan, desain frame, filter, memantau transaksi, dan melihat laporan pendapatan setiap event.

# **Bagian 2 — Tujuan Produk**

## **Tujuan Produk (Terukur)**

• Customer dapat menyelesaikan seluruh proses penggunaan photobooth secara mandiri tanpa bantuan operator.

• Sistem menyediakan panduan pada setiap tahapan penggunaan, mulai dari halaman awal hingga pengunduhan softcopy.

• Customer dapat memilih paket foto, melakukan pembayaran, memilih frame dan filter, serta mencetak foto melalui satu sistem.

• Customer dapat menerima hasil cetak dan mengakses softcopy melalui QR code setelah sesi selesai.

## **Tujuan Teknis dan Operasional**

• Software dapat terhubung dengan kamera, layar sentuh, dan printer.

• Sistem pembayaran mendukung metode QRIS dan transfer sesuai mekanisme verifikasi yang disepakati.

• Sistem dapat memproses foto, memasang frame dan filter, serta mengirim hasilnya ke printer secara otomatis.

• Hasil foto tersimpan secara otomatis dan dapat diakses melalui QR code.

• Admin dapat mengatur harga, paket cetak, frame, filter, dan melihat laporan transaksi.

• Fitur utama pengambilan foto dan pencetakan tetap dapat digunakan ketika koneksi internet terputus, selama perangkat dan sistem lokal berfungsi.

# **Bagian 3 — User Stories dan Prioritas**

| ID | User Story | Prioritas |
| :---: | :---- | :---: |
| US-01 | Sebagai customer, saya ingin memulai sesi melalui tombol START agar dapat menggunakan photobooth secara mandiri. | Must |
| US-02 | Sebagai customer, saya ingin memilih paket dan jumlah cetakan agar dapat menentukan layanan yang diinginkan. | Must |
| US-03 | Sebagai customer, saya ingin melakukan pembayaran melalui QRIS atau transfer agar dapat menyelesaikan transaksi sebelum foto. | Must\* |
| US-04 | Sebagai customer, saya ingin memilih desain frame agar hasil foto sesuai keinginan. | Must |
| US-05 | Sebagai customer, saya ingin memilih filter foto agar hasil foto terlihat sesuai preferensi. | Should |
| US-06 | Sebagai customer, saya ingin melihat live view dan countdown agar dapat mempersiapkan diri sebelum foto diambil. | Must |
| US-07 | Sebagai customer, saya ingin melihat preview hasil foto sebelum dicetak. | Must |
| US-08 | Sebagai customer, saya ingin mencetak foto secara otomatis sesuai jumlah cetakan yang dipilih. | Must |
| US-09 | Sebagai customer, saya ingin mendapatkan QR code untuk mengunduh softcopy agar dapat menyimpan foto di HP. | Must |
| US-10 | Sebagai admin, saya ingin mengatur harga, paket, frame, dan filter agar dapat menyesuaikan layanan photobooth. | Must |
| US-11 | Sebagai admin, saya ingin melihat riwayat transaksi dan laporan pendapatan agar dapat memantau hasil operasional. | Should |
| US-12 | Sebagai customer, saya ingin mendapatkan petunjuk atau informasi ketika terjadi gangguan agar mengetahui langkah yang harus dilakukan. | Must |

*\* Prioritas pembayaran perlu disesuaikan jika model bisnisnya ternyata gratis untuk customer.*

# **Bagian 4 — Acceptance Criteria**

### **US-02 — Memilih Paket dan Jumlah Cetakan**

• AC-02.1: Sistem menampilkan pilihan paket dan jumlah cetakan yang tersedia.

• AC-02.2: Dua lembar cetakan sudah termasuk dalam harga dasar.

• AC-02.3: Jika customer memilih cetakan tambahan, sistem otomatis menghitung biaya tambahan sesuai harga yang telah ditentukan admin.

• AC-02.4: Sistem menampilkan total pembayaran sebelum customer melanjutkan ke halaman pembayaran.

### **US-03 — Pembayaran**

• AC-03.1: Sistem menampilkan pilihan metode pembayaran QRIS dan transfer.

• AC-03.2: Sistem menampilkan nominal pembayaran sesuai paket dan jumlah cetakan yang dipilih.

• AC-03.3: Customer hanya dapat melanjutkan ke tahap berikutnya setelah pembayaran terverifikasi.

• AC-03.4: Jika pembayaran gagal atau belum terverifikasi, sistem menampilkan informasi status pembayaran.

• AC-03.5: Sistem menyimpan riwayat transaksi setiap customer.

**Catatan penting:** QRIS dan transfer tidak selalu punya mekanisme konfirmasi otomatis yang sama. Untuk QRIS, developer perlu menjelaskan integrasi payment gateway. Untuk transfer, perlu diputuskan apakah menggunakan virtual account dengan verifikasi otomatis atau transfer manual dengan verifikasi admin. Jangan sampai customer sudah transfer tetapi software tidak bisa mendeteksi pembayarannya.

### **US-06 — Pengambilan Foto**

• AC-06.1: Sistem menampilkan live view kamera sebelum foto diambil.

• AC-06.2: Sistem menampilkan countdown sebelum mengambil foto secara otomatis.

• AC-06.3: Sistem memberikan instruksi kepada customer selama proses pengambilan foto.

• AC-06.4: Jika kamera tidak terhubung, sistem menampilkan pesan kesalahan dan menghentikan proses pengambilan foto.

### **US-08 — Pencetakan Foto**

• AC-08.1: Setelah customer mengonfirmasi hasil foto, sistem otomatis mengirimkan foto ke printer.

• AC-08.2: Sistem mencetak foto sesuai jumlah cetakan yang telah dibayar.

• AC-08.3: Sistem menampilkan status pencetakan.

• AC-08.4: Jika printer mengalami gangguan, sistem menampilkan instruksi untuk menghubungi bantuan dan tidak menghilangkan hasil foto yang sudah diproses.

### **US-09 — Mengakses Softcopy**

• AC-09.1: Setelah proses foto selesai, sistem menampilkan QR code untuk mengakses hasil foto.

• AC-09.2: QR code mengarahkan customer ke halaman download foto melalui browser HP.

• AC-09.3: Customer dapat mengunduh hasil foto tanpa harus menginstal aplikasi.

• AC-09.4: Jika koneksi internet terputus, sistem tetap menyimpan foto secara lokal dan menyediakan proses upload kembali setelah koneksi tersedia.
