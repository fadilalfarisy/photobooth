# ADR-XXXX: [Keputusan dalam satu kalimat, kata kerja aktif]

- **Status:** Diusulkan | Diterima | Ditolak | Digantikan oleh [ADR-XXXX](./XXXX-judul.md)
- **Tanggal:** [DD-MM-YYYY]
- **Terkait:** [PRD.md](../PRD.md) · [ARCHITECTURE.md](../ARCHITECTURE.md) (tautkan bagian yang relevan)

> **Panduan (hapus setelah diisi):**
>
> **Kapan perlu menulis ADR?** Tulis hanya jika memenuhi minimal dua dari tiga:
> 1. Mahal atau menyakitkan untuk diubah nanti (database, framework, model autentikasi).
> 2. Ada alternatif serius yang layak dipertimbangkan.
> 3. Seseorang pasti akan bertanya *"kenapa begini, bukan begitu?"*
>
> Tidak perlu ADR untuk keputusan sepele (mis. memilih Prettier atau Tailwind tanpa pertimbangan berarti).
>
> **Aturan penting:**
> - **Satu ADR = satu keputusan.** Jangan menggabungkan beberapa keputusan.
> - **Panjang maksimal satu halaman.** Jika lebih, kamu menulis esai, bukan catatan keputusan.
> - **Jangan mengedit ADR yang sudah Diterima.** Jika keputusan berubah, tulis ADR baru lalu ubah status yang lama
>   menjadi *Digantikan oleh ADR-XXXX*. Riwayat berpikirmu ikut terekam, dan itu bagian dari buktinya.
> - **Tulis pada saat memutuskan**, bukan setelah selesai coding. Tanggal commit akan membuktikannya.
> - **Penamaan berkas:** `NNNN-kata-kunci-singkat.md`, nomor berurutan dan tidak dipakai ulang.

---

## Konteks

> Apa masalah atau kebutuhan yang memaksa keputusan ini? Sebutkan **batasan nyata** (waktu, skill, biaya, kebutuhan di PRD).
> Tulis fakta, bukan opini. 3-6 kalimat atau poin.

## Opsi yang Dipertimbangkan

> Minimal 2, idealnya 2-3. Untuk tiap opsi: kelebihan dan kekurangan **yang relevan dengan konteks di atas**.
> Sertakan opsi yang akhirnya ditolak, dengan alasan jujur. Jangan membuat opsi tiruan hanya agar terlihat ada pilihan.

### Opsi A: [nama]
- Kelebihan: ...
- Kekurangan: ...

### Opsi B: [nama]
- Kelebihan: ...
- Kekurangan: ...

## Keputusan

> Satu atau dua kalimat: **kita memilih X**, karena [alasan utama yang terhubung ke konteks].
> Jika keputusan ini sangat tipis marginnya, katakan terus terang.

## Konsekuensi

> Dampak dari keputusan ini, **termasuk yang buruk**. ADR tanpa sisi negatif biasanya tidak jujur.

- **Positif:** ...
- **Negatif / trade-off yang diterima:** ...
- **Pekerjaan lanjutan:** ... (opsional, mis. aturan yang harus dipatuhi di kode)

## Kapan Ditinjau Ulang

> Kondisi konkret yang membuat keputusan ini layak dipertimbangkan lagi.
> Contoh: "Jika data transaksi melewati sekitar 1 juta baris" atau "Jika butuh fitur real-time".
