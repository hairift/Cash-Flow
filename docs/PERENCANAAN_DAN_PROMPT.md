# Perencanaan Arsitektur & Prompt Eksekusi — KasTera (Cash-Flow)

Dokumen ini menjadi cetak biru teknis dan prompt acuan sebelum pembangunan penuh aplikasi mobile **KasTera** (repository `https://github.com/hairift/Cash-Flow`).

## 1. Prompt Acuan Pembangunan

- **Target Produk:** Aplikasi mobile Android native-compiled berbasis **React Native (TypeScript, Expo Prebuild)** bernama **KasTera** (*Tagline: Catat. Kelola. Bertumbuh.*) dalam repository open-source **Cash-Flow** berlisensi **GNU GPL-3.0**.
- **Prinsip Desain:** Sistem desain semantik terinspirasi **DaisyUI** (`base-100` non-putih murni `#F7F5EF`, `base-200`, `base-300`, `primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`) dengan dukungan Tema Terang dan Tema Gelap penuh, bebas AI slop, memiliki ikon pemuatan (`IndikatorMuatDaisy`), status lengkap (kosong, memuat, galat), serta aksesibilitas sentuh minimal `44x44 dp` dan label `accessibilityLabel`.
- **Peran Pengguna Awal (Onboarding) & Multi-Profil:**
  1. Pelaku UMKM dan pemilik usaha kecil (`umkm`) -> otomatis mengaktifkan modul UMKM & Dompet Usaha.
  2. Pedagang dan pemilik toko (`pedagang`) -> otomatis mengaktifkan modul UMKM & stok barang.
  3. Ibu rumah tangga (`ibu_rumah_tangga`) -> fokus anggaran rumah tangga & kategori belanja harian.
  4. Mahasiswa dan pelajar (`mahasiswa`) -> fokus anggaran mingguan & target tabungan.
  5. Pekerja dan karyawan (`karyawan`) -> fokus alokasi gaji, cicilan, dan arus kas bulanan.
  6. Freelancer (`freelancer`) -> fokus piutang klien, proyek, dan pemasukan tidak tetap.
  7. Pengelola keuangan keluarga (`keluarga`) -> multi-dompet keluarga & anggaran kategori bersama.
  8. Pengguna pribadi (`pribadi`) -> ringkas untuk pencatatan harian pribadi.
- **Clean Architecture & Penamaan Bahasa Indonesia:**
  - `src/domain/`: Entitas, NilaiObjek (`NilaiUang` berbasis `decimal.js`, bukan float/double), AturanBisnis, antarmuka `IRepositori*`.
  - `src/aplikasi/`: DTO, KasusPenggunaan (`CatatTransaksi`, `TransferAntarDompet`, `KelolaDompet`, `KelolaKategori`, `KelolaAnggaran`, `KelolaUtangPiutang`, `BuatLaporanKeuangan`, `KelolaUmkm`, `KelolaBackupRestore`, `KelolaFiturTambahan`, `AnalisisKondisiKeuangan`), Validasi, KontainerDependensi.
  - `src/infrastruktur/`: Koneksi SQLite (`expo-sqlite`), migrasi terstruktur dengan `PRAGMA foreign_keys = ON`, indeks, transaksi atomik, implementasi repositori, ekspor PDF (`expo-print`) & CSV, notifikasi lokal (`expo-notifications`), penyimpanan aman (`expo-secure-store` + hash PIN `expo-crypto`).
  - `src/presentasi/`: Tema Daisy, komponen UI, ViewModel berbasis hook MVVM, dan 16 halaman navigasi lengkap.

## 2. Rencana Eksekusi Bertahap

1. **Inisialisasi Proyek & Lisensi:** Bangun kerangka Expo + React Native TypeScript, unduh aset font (`Plus Jakarta Sans` & `IBM Plex Mono`), siapkan `LICENSE` GPL-3.0, `NOTICES.md`, dan `ATTRIBUTIONS.md`.
2. **Lapisan Domain & SQLite:** Implementasikan `NilaiUang` (desimal presisi tinggi), entitas lengkap, aturan bisnis murni (transfer tidak menggandakan pemasukan/pengeluaran, pelunasan utang/piutang atomik tanpa pencatatan ganda, perhitungan laba bersih UMKM = `Omzet - HPP - Biaya Operasional`), skema SQLite + migrasi v1, dan seluruh repositori atomik.
3. **Lapisan Aplikasi & Layanan:** Implementasikan seluruh use case, validasi input, backup JSON berskema + checksum dengan rollback atomik saat restore gagal, ekspor PDF & CSV UTF-8 BOM, pengingat lokal, dan kontainer DI.
4. **Lapisan Presentasi (DaisyUI Semantic Theme + MVVM):** Implementasikan tema terang/gelap, komponen UI lengkap termasuk `IndikatorMuatDaisy`, grafik SVG informatif, kalender transaksi, onboarding 8 peran, dashboard lengkap (saldo privasi, arus kas, dompet, anggaran, kondisi keuangan, quick action), transaksi + filter/sort + bukti foto, dompet + transfer, kategori + preservasi histori, anggaran + riwayat, utang/piutang + cicilan, modul UMKM (stok, penjualan HPP, pembelian, modal, biaya operasional, laba rugi), fitur tambahan (target tabungan, aset, transaksi berulang, catatan keuangan, ringkasan otomatis), pengaturan + kunci PIN + multi-profil, backup/restore, dan halaman About.
5. **Pengujian Otomatis:** Tulis dan jalankan test suite Jest menyeluruh (domain, validasi, aturan bisnis, backup/restore, serta integrasi SQLite nyata dengan `better-sqlite3` pada runner test Node agar seluruh query SQL, FK, dan transaksi atomik benar-benar teruji).
6. **Build Release Android (APK & AAB) & Emulator Verification:** Jalankan `expo prebuild --platform android`, konfigurasi keystore rilis yang aman (di luar git), kompilasi `assembleRelease` APK dan `bundleRelease` AAB, jalankan emulator `QuranKu_AVD`, instal APK rilis nyata, uji alur interaktif dan cek logcat, serta ambil tangkapan layar asli untuk seluruh halaman utama ke `docs/screenshots/`.
7. **Dokumentasi & GitHub Release:** Lengkapi `README.md` dan seluruh dokumen `docs/`, audit kepatuhan GPL-3.0 & `antislop` Delivery Gate, commit menggunakan Conventional Commits ke `https://github.com/hairift/Cash-Flow.git` branch `main`, atur About repo, dan terbitkan Release `v1.0.0` beserta lampiran APK dan AAB rilis.
