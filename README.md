<div align="center">
  <img src="assets/images/icon.png" alt="Logo KasTera" width="112" />
  <h1>KasTera (Cash-Flow)</h1>
  <p><strong>Catat. Kelola. Bertumbuh.</strong></p>
  <p>Aplikasi mobile pencatatan arus kas dan pembukuan keuangan offline-first untuk pribadi, keluarga, dan pelaku UMKM Indonesia.</p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/Lisensi-GNU%20GPL--3.0-145340.svg" alt="Lisensi GNU GPL-3.0" /></a>
    <img src="https://img.shields.io/badge/React%20Native-0.88.1-2C4C54.svg" alt="React Native 0.88.1" />
    <img src="https://img.shields.io/badge/Expo%20SDK-58.1.0-145340.svg" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/TypeScript-6.0.3-1F5E87.svg" alt="TypeScript" />
    <img src="https://img.shields.io/badge/SQLite-Offline--First-B84E1B.svg" alt="SQLite Offline First" />
  </p>
</div>

---

**KasTera** (dikembangkan dalam repository **Cash-Flow**) adalah aplikasi Android berbasis React Native TypeScript yang dirancang untuk mencatat uang masuk, uang keluar, transfer antardompet, anggaran, utang/piutang, serta pembukuan usaha kecil (UMKM) secara menyeluruh tanpa ketergantungan koneksi internet maupun akun awan wajib.

Seluruh lapisan proyek dari Domain hingga Presentasi ditulis dengan **Clean Architecture**, pola **MVVM**, penamaan pengidentifikasi (variabel, kelas, fungsi, tabel, komentar teknis) berbahasa Indonesia, serta kalkulasi nominal desimal presisi tetap agar bebas dari penyimpangan floating-point.

## Daftar Isi

- [Keunggulan & Prinsip Desain](#keunggulan--prinsip-desain)
- [Peran Pengguna (Onboarding)](#peran-pengguna-onboarding)
- [Fitur Utama & Pembukuan UMKM](#fitur-utama--pembukuan-umkm)
- [Galeri Tangkapan Layar Aplikasi](#galeri-tangkapan-layar-aplikasi)
- [Arsitektur & Teknologi](#arsitektur--teknologi)
- [Skema Database SQLite & Integritas Data](#skema-database-sqlite--integritas-data)
- [Instalasi, Pengembangan, & Build Rilis](#instalasi-pengembangan--build-rilis)
- [Pengujian Otomatis](#pengujian-otomatis)
- [Dokumentasi Lengkap](#dokumentasi-lengkap)
- [Lisensi Sumber Terbuka & Atribusi](#lisensi-sumber-terbuka--atribusi)

---

## Keunggulan & Prinsip Desain

Antarmuka KasTera menerapkan sistem token semantik bergaya **DaisyUI** (`base-100`, `base-200`, `base-300`, `primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`) yang dikompilasi ke komponen native React Native dengan arah desain **Nusantara Ledger Editorial**:

- **Palet Warna Nyaman di Mata:** Tema Terang menggunakan kertas buku kas hangat (`#F7F5EF`), bukan putih polos yang menyilaukan, berpadu dengan Hijau Pinus Nusantara (`#145340`), Slate Teal (`#2C4C54`), dan aksen fokus Terakota (`#B84E1B`). Tema Gelap (`#111816`) menyesuaikan seluruh warna agar rasio kontras tetap memenuhi standar **WCAG AA** (minimal `4.5:1`).
- **Tipografi Keterbacaan Tinggi:** Menggunakan **Plus Jakarta Sans** untuk antarmuka serta **IBM Plex Mono** (`tabular-nums`) untuk nominal Rupiah agar angka selalu sejajar presisi saat dipindai.
- **Ikon & Logo Orisinal:** Bebas dari emoji antarmuka; seluruh ikon digambar melalui vektor SVG geometris konsisten di [`IkonAplikasi.tsx`](src/presentasi/komponen/IkonAplikasi.tsx) dan monogram buku kas terbuka di [`LogoKasTera.tsx`](src/presentasi/komponen/LogoKasTera.tsx).
- **Status UI Lengkap & Aksesibilitas:** Menyediakan indikator pemuatan khas KasTera (`IndikatorMuatDaisy`), status kosong (`KeadaanKosongDaisy`), status galat (`KeadaanErrorDaisy`), dialog konfirmasi, target sentuh minimal `44x44 dp`, label aksesibilitas pembaca layar, dan penghargaan terhadap pengaturan *Reduce Motion* perangkat.

---

## Peran Pengguna (Onboarding)

Saat pertama kali membuka aplikasi (atau saat menambah profil keuangan baru pada satu perangkat), pengguna dapat memilih satu dari 8 peran sesuai kebutuhannya:

| Peran Pengguna | Fokus Awal & Konfigurasi Bawaan |
|---|---|
| **Pelaku UMKM & Usaha Kecil** | Mengaktifkan modul pembukuan UMKM, dompet **Kas Usaha**, serta kategori penjualan & operasional |
| **Pedagang & Pemilik Toko** | Fokus pencatatan stok barang, kulakan pemasok, penjualan HPP, dan pemisahan kas toko |
| **Ibu Rumah Tangga** | Fokus anggaran rumah tangga, belanja kebutuhan harian, listrik/air, dan dompet keluarga |
| **Mahasiswa & Pelajar** | Fokus anggaran mingguan, uang saku, dan target tabungan pendidikan |
| **Pekerja & Karyawan** | Fokus alokasi gaji bulanan, cicilan rutin, tabungan, dan evaluasi surplus bersih |
| **Freelancer** | Fokus pencatatan piutang proyek klien, arus pemasukan tidak tetap, dan dana darurat |
| **Pengelola Keuangan Keluarga** | Multi-dompet keluarga terpisah serta pengawasan batas anggaran bersama |
| **Pengguna Pribadi** | Pengaturan ringkas untuk pencatatan pemasukan, pengeluaran, dan dompet pribadi harian |

---

## Fitur Utama & Pembukuan UMKM

### Fitur Keuangan Inti
- **Dashboard (Beranda) Informatif:** Menampilkan total saldo keseluruhan, total pemasukan & pengeluaran bulan berjalan, selisih bersih, kondisi keuangan deterministik, grafik arus kas 7 hari, strip dompet aktif, ringkasan anggaran, riwayat transaksi terbaru, ringkasan keuangan otomatis, serta **mode privasi nominal (`Rp ••••••`)**.
- **Pencatatan Uang Masuk, Keluar, & Transfer Antardompet:** Pencatatan lengkap dengan nominal cepat, kategori, dompet asal/tujuan, tanggal, waktu, pihak terkait, metode pembayaran, catatan, dan **foto bukti transaksi** (kamera/galeri). Transfer antardompet tercatat sebagai `transfer` sehingga tidak menggandakan perhitungan pemasukan atau pengeluaran.
- **Manajemen Dompet & Kategori:** Mendukung multi-dompet (Tunai, Rekening Bank, E-Wallet, Dompet Usaha, Dompet Pribadi, Tabungan, Keluarga) dengan validasi hapus, serta kategori kustom (pilih ikon & warna) yang mempertahankan salinan label pada riwayat transaksi lama saat kategori diubah atau dihapus.
- **Anggaran & Budgeting:** Anggaran mingguan, bulanan, kategori, atau khusus usaha dengan indikator persentase penggunaan, peringatan saat mendekati batas (`>= 80%`), tanda terlampaui (`> 100%`), dan riwayat periode.
- **Laporan Keuangan & Ekspor:** 9 mode laporan (Harian, Mingguan, Bulanan, Tahunan, Pemasukan, Pengeluaran, Per Kategori, Per Dompet, Ringkasan Arus Kas), filter tanggal/kategori/dompet, perbandingan terhadap periode sebelumnya, grafik batang SVG, serta ekspor langsung ke **PDF** (`expo-print`) dan **CSV / Excel** (UTF-8 BOM dengan pemisah titik koma).
- **Pencarian, Filter, & Pengurutan Transaksi:** Pencarian kata kunci (catatan, kategori, pihak terkait, nominal), filter jenis/kategori/dompet/rentang tanggal, serta urut berdasarkan terbaru, terlama, nominal terbesar, atau nominal terkecil.
- **Utang & Piutang Terintegrasi:** Mencatat kewajiban utang dan tagihan piutang, tanggal jatuh tempo, cicilan bertahap, sisa kewajiban otomatis, dan pengingat jatuh tempo. Setiap pembayaran langsung memperbarui dompet dan buku kas dalam satu transaksi atomik tanpa pencatatan ganda.
- **Keamanan, Pengingat, & Backup/Restore Lokal:** Kunci PIN lokal (hash SHA-256 disimpan di `expo-secure-store`), notifikasi pengingat lokal yang dapat dinyalakan/dimatikan, ekspor cadangan JSON berskema `v1.0.0` + checksum SHA-256, dan validasi ketat sebelum pemulihan data.

### Modul Khusus UMKM (Opsional & Dapat Dinonaktifkan)
- Katalog **stok barang sederhana** dengan harga beli (**Harga Pokok Penjualan / HPP**), harga jual, dan kuantitas stok.
- **Catat Penjualan** terintegrasi: otomatis menghitung omzet, total HPP, laba kotor, mengurangi stok barang, dan memasukkan kas ke **Dompet Usaha** dalam satu transaksi atomik.
- **Kulakan / Pembelian Stok**, **Setor Modal Usaha**, dan **Biaya Operasional Usaha**.
- **Laporan Laba Rugi Usaha:** Laba bersih dihitung secara akuntansi sederhana (`Omzet Penjualan - HPP - Biaya Operasional Usaha`), bukan sekadar menjumlahkan seluruh uang masuk.
- **Pemisahan Keuangan Usaha & Pribadi:** Menampilkan perbandingan saldo dompet usaha terhadap dompet pribadi secara terpisah agar kas toko tidak bercampur dengan pengeluaran rumah tangga.

### Fitur Tambahan
- **Target Tabungan** dengan progres alokasi dana antardompet.
- **Pencatatan Aset Sederhana** untuk melacak nilai aset milik pribadi atau usaha.
- **Kalender Transaksi** bulanan interaktif pada halaman Transaksi.
- **Transaksi Berulang** (harian, mingguan, bulanan, tahunan) dan **Catatan Keuangan** memo cepat.
- **Multi-Profil Keuangan** dalam satu perangkat.

---

## Galeri Tangkapan Layar Aplikasi

Seluruh tangkapan layar berikut diambil langsung dari aplikasi rilis Android (`app-release.apk`) yang berjalan di Android Emulator:

| Onboarding 8 Peran | Beranda (Tema Terang) | Catat Uang Masuk | Catat Uang Keluar |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-onboarding.png" alt="Onboarding 8 Peran" width="210" /> | <img src="docs/screenshots/02-dashboard.png" alt="Dashboard Beranda Terang" width="210" /> | <img src="docs/screenshots/03-form-pemasukan.png" alt="Form Uang Masuk" width="210" /> | <img src="docs/screenshots/04-form-pengeluaran.png" alt="Form Uang Keluar" width="210" /> |

| Riwayat Transaksi | Detail Transaksi | Manajemen Dompet & Transfer | Anggaran & Budgeting |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/05-riwayat-transaksi.png" alt="Riwayat Transaksi" width="210" /> | <img src="docs/screenshots/06-detail-transaksi.png" alt="Detail Transaksi" width="210" /> | <img src="docs/screenshots/07-dompet.png" alt="Manajemen Dompet" width="210" /> | <img src="docs/screenshots/08-anggaran.png" alt="Anggaran dan Budgeting" width="210" /> |

| Laporan Keuangan & Ekspor | Ruang Pembukuan UMKM | Utang & Piutang | Target, Aset, & Fitur Lain |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/09-laporan.png" alt="Laporan Keuangan" width="210" /> | <img src="docs/screenshots/12-umkm.png" alt="Modul Pembukuan UMKM" width="210" /> | <img src="docs/screenshots/13-utang-piutang.png" alt="Utang dan Piutang" width="210" /> | <img src="docs/screenshots/15-fitur-tambahan.png" alt="Target Tabungan dan Aset" width="210" /> |

| Pengaturan Aplikasi | Beranda (Tema Gelap) | Tentang & Lisensi GPL-3.0 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/10-pengaturan.png" alt="Pengaturan Aplikasi" width="210" /> | <img src="docs/screenshots/14-tema-gelap.png" alt="Dashboard Tema Gelap" width="210" /> | <img src="docs/screenshots/11-tentang.png" alt="Tentang Aplikasi" width="210" /> |

---

## Arsitektur & Teknologi

```text
Cash-Flow/
├── assets/                     # Ikon launcher, ikon adaptif, font lokal, foto contoh struk
├── __tests__/                  # Pengujian unit aturan bisnis & integrasi end-to-end SQLite
├── docs/                       # Dokumentasi teknis, panduan pengguna, dan tangkapan layar rilis
└── src/
    ├── domain/                 # Entitas, NilaiUang (decimal.js), aturan bisnis murni, kontrak repositori
    ├── aplikasi/               # Use cases, validasi input, format tanggal ID, layanan & kontainer DI
    ├── infrastruktur/          # Skema SQLite, driver expo-sqlite, repositori atomik, layanan perangkat
    └── presentasi/             # Tema DaisyUI, komponen UI, ViewModel MVVM, 16 halaman & navigasi
```

**Tumpukan Teknologi Terpasang:**
- **Framework & Bahasa:** React `19.3.0`, React Native `0.88.1`, Expo SDK `~58.1.0`, TypeScript `~6.0.3`
- **Database & Presisi Uang:** `expo-sqlite` `~58.0.18`, `decimal.js` `^10.5.0`
- **Navigasi & Grafik:** `@react-navigation/native` `^7.1.20`, `@react-navigation/bottom-tabs` `^7.4.9`, `@react-navigation/native-stack` `^7.6.10`, `react-native-svg` `15.16.0`
- **Layanan Perangkat & Keamanan:** `expo-secure-store`, `expo-crypto`, `expo-print`, `expo-sharing`, `expo-file-system`, `expo-document-picker`, `expo-image-picker`, `expo-notifications`, `@expo-google-fonts/plus-jakarta-sans`, `@expo-google-fonts/ibm-plex-mono`

Penjelasan rinci tiap lapisan tersedia di [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).

---

## Skema Database SQLite & Integritas Data

Basis data lokal (`kastera_keuangan.db`) menjalankan `PRAGMA foreign_keys = ON` dengan **15 tabel** (tabel migrasi `versi_skema` serta 14 tabel entitas keuangan, UMKM, dan fitur tambahan). Seluruh mutasi saldo, transfer antardompet, cicilan utang/piutang, penjualan stok UMKM, hingga pemulihan backup berjalan di dalam transaksi eksklusif atomik (`withExclusiveTransactionAsync`).

Rincian kolom, relasi kunci asing, dan 7 indeks kinerja dijelaskan pada [docs/DATABASE.md](docs/DATABASE.md).

---

## Instalasi, Pengembangan, & Build Rilis

### Menjalankan Kode Sumber Secara Lokal

Prasyarat: Node.js 20 LTS atau 22 LTS, Java JDK 21, dan Android SDK (`adb` & Build-Tools).

```bash
git clone https://github.com/hairift/Cash-Flow.git
cd Cash-Flow
npm install --legacy-peer-deps

# Verifikasi tipe TypeScript dan pengujian otomatis
npm run typecheck
npm test

# Siapkan proyek Android native dan jalankan di emulator/perangkat
npx expo prebuild --platform android
npx expo run:android
```

### Mengunduh APK Rilis Siap Pasang

Pengguna Android dapat langsung mengunduh berkas **`KasTera-v1.0.0-release.apk`** yang sudah ditandatangani dari halaman [GitHub Releases](https://github.com/hairift/Cash-Flow/releases) tanpa perlu melakukan kompilasi ulang.

Untuk panduan penandatanganan keystore dan kompilasi `assembleRelease` (APK) maupun `bundleRelease` (AAB), ikuti [docs/PANDUAN_BUILD.md](docs/PANDUAN_BUILD.md).

---

## Pengujian Otomatis

Seluruh aturan bisnis inti dan alur transaksi SQLite diuji melalui Jest (`npm test -- --verbose`) menggunakan driver SQLite in-memory (`sql.js`) sehingga memverifikasi query SQL, kendala foreign key, transfer tanpa pencatatan ganda, perhitungan HPP/laba rugi UMKM, cicilan utang atomik, target tabungan, penguncian PIN, serta validasi checksum backup/restore secara nyata:

```text
Test Suites: 3 passed, 3 total
Tests:       18 passed, 18 total
```

Cakupan berkas uji:
- [`__tests__/NilaiUangDanAturanBisnis.test.ts`](__tests__/NilaiUangDanAturanBisnis.test.ts): Aritmetika presisi desimal, validasi input, aturan anggaran, dan evaluasi kondisi keuangan.
- [`__tests__/IntegrasiDatabaseKasTera.test.ts`](__tests__/IntegrasiDatabaseKasTera.test.ts): Alur end-to-end onboarding, transaksi, transfer antardompet, penghapusan kategori dengan preservasi histori, cicilan utang, modul UMKM HPP, laporan keuangan, dan backup/restore checksum.
- [`__tests__/FiturTambahanDanLaporan.test.ts`](__tests__/FiturTambahanDanLaporan.test.ts): Target tabungan, aset, transaksi berulang, catatan keuangan, perbandingan laporan antarperiode, dan hash PIN keamanan.

---

## Dokumentasi Lengkap

- [DESIGN.md](DESIGN.md): Arah visual, token palet warna DaisyUI, tipografi, dan verifikasi kontras WCAG AA
- [docs/PERENCANAAN_DAN_PROMPT.md](docs/PERENCANAAN_DAN_PROMPT.md): Cetak biru arsitektur dan spesifikasi perencanaan
- [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md): Pemisahan lapisan Clean Architecture dan alur data MVVM
- [docs/DATABASE.md](docs/DATABASE.md): Skema SQLite, relasi tabel, indeks, dan format backup JSON
- [docs/PANDUAN_PENGGUNA.md](docs/PANDUAN_PENGGUNA.md): Panduan penggunaan untuk pengguna pribadi, keluarga, dan UMKM
- [docs/PANDUAN_PENGEMBANG.md](docs/PANDUAN_PENGEMBANG.md): Panduan lingkungan pengembangan dan konvensi kode
- [docs/PANDUAN_BUILD.md](docs/PANDUAN_BUILD.md): Panduan kompilasi Release APK dan AAB Android
- [docs/CHANGELOG.md](docs/CHANGELOG.md): Riwayat perubahan versi aplikasi
- [CONTRIBUTING.md](CONTRIBUTING.md) | [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | [SECURITY.md](SECURITY.md)

---

## Lisensi Sumber Terbuka & Atribusi

Proyek **KasTera (Cash-Flow)** dilisensikan di bawah **GNU General Public License Version 3.0 (GPL-3.0)**. Lihat berkas [LICENSE](LICENSE) untuk teks lengkap lisensi, [NOTICES.md](NOTICES.md) untuk daftar lisensi pustaka pihak ketiga, dan [ATTRIBUTIONS.md](ATTRIBUTIONS.md) untuk atribusi font, ikon, serta logo.
