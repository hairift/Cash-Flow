# Catatan Perubahan (Changelog)

Seluruh perubahan penting pada aplikasi **KasTera (Cash-Flow)** didokumentasikan menggunakan format Semantic Versioning.

## [1.0.0] - 2026-11-28

### Fitur Baru
- Onboarding interaktif dengan 8 pilihan peran (UMKM, Pedagang, Ibu Rumah Tangga, Mahasiswa, Karyawan, Freelancer, Keluarga, dan Pribadi) serta dukungan multi-profil keuangan.
- Dashboard (Beranda) lengkap dengan toggle privasi nominal, kondisi keuangan deterministik, strip dompet aktif, grafik batang arus kas 7 hari, ringkasan anggaran, dan ringkasan keuangan otomatis.
- Pencatatan uang masuk, uang keluar, dan transfer antardompet (tanpa pencatatan ganda) lengkap dengan lampiran foto bukti transaksi.
- Manajemen dompet dan kategori kustom (pemilih ikon dan warna) dengan preservasi label kategori historis.
- Anggaran mingguan, bulanan, kategori, dan usaha lengkap dengan indikator peringatan (>= 80%) dan terlampaui (> 100%) serta riwayat anggaran.
- Laporan keuangan 9 mode dengan filter tanggal/kategori/dompet, perbandingan periode sebelumnya, serta ekspor PDF dan CSV.
- Modul Utang & Piutang beserta cicilan bertahap terintegrasi ke buku kas tanpa pencatatan ganda.
- Modul pembukuan UMKM: manajemen produk & stok barang, penjualan dengan kalkulasi HPP & laba kotor, pembelian stok, modal usaha, biaya operasional, pemisahan kas usaha/pribadi, dan laporan laba rugi bersih.
- Fitur tambahan: Target Tabungan, Aset Sederhana, Kalender Transaksi, Transaksi Berulang, dan Catatan Keuangan.
- Keamanan & offline: database SQLite lokal dengan transaksi atomik, aritmetika desimal presisi tinggi (`decimal.js`), kunci PIN SHA-256 (`expo-secure-store`), backup/restore JSON berskema `v1.0.0` dengan checksum SHA-256, tema terang kertas hangat (`#F7F5EF`) dan tema gelap (`#111816`), serta halaman Tentang berlisensi GNU GPL-3.0.
