# Panduan Berkontribusi

Terima kasih telah tertarik ikut mengembangkan **KasTera (Cash-Flow)**. Proyek ini dilisensikan di bawah **GNU General Public License v3.0 (GPL-3.0)**, sehingga seluruh kontribusi yang digabungkan ke repository ini turut didistribusikan di bawah lisensi yang sama.

## Aturan Penulisan Kode & Arsitektur

1. **Bahasa Indonesia pada Penamaan Kode:** Gunakan Bahasa Indonesia yang jelas dan konsisten untuk nama folder, berkas, kelas, antarmuka, metode, variabel, properti, serta komentar kode (tanpa menerjemahkan kata kunci TypeScript atau API bawaan React Native/Expo).
2. **Clean Architecture:** Pertahankan batas lapisan antara `src/domain/`, `src/aplikasi/`, `src/infrastruktur/`, dan `src/presentasi/`. Logika bisnis tidak boleh ditulis langsung di komponen UI.
3. **Presisi Nominal Keuangan:** Seluruh perhitungan uang wajib menggunakan kelas `NilaiUang` berbasis `decimal.js`, bukan `number` floating-point.
4. **Standar Desain:** Pertahankan kompatibilitas Tema Terang dan Tema Gelap, penuhi rasio kontras WCAG AA, dan hindari perubahan UI yang tidak memiliki fungsi nyata.

## Format Commit (Conventional Commits)

Gunakan format pesan commit berikut:

- `feat: menambahkan pencatatan transaksi berulang`
- `fix: memperbaiki perhitungan sisa kewajiban utang`
- `docs: memperbarui panduan database SQLite`
- `refactor: memisahkan layanan ekspor PDF dan CSV`
- `test: menambahkan pengujian transfer antardompet`

## Alur Pull Request

1. Fork repository `https://github.com/hairift/Cash-Flow` dan buat branch baru dari `main`.
2. Jalankan pengujian (`npm test`) dan pemeriksaan tipe (`npx tsc --noEmit`) sebelum mengajukan Pull Request.
3. Isi template Pull Request dengan ringkasan perubahan, bukti pengujian, serta tangkapan layar jika menyentuh antarmuka.
