# Kebijakan Keamanan (Security Policy)

## Ruang Lingkup Keamanan

**KasTera (Cash-Flow)** dirancang sebagai aplikasi pencatatan keuangan offline-first. Seluruh data finansial disimpan secara lokal pada perangkat pengguna menggunakan database SQLite, sementara PIN keamanan aplikasi disimpan dalam bentuk hash kriptografis pada penyimpanan aman perangkat.

## Praktik Keamanan Wajib dalam Kode

- Dilarang keras menyimpan API key, password, keystore, maupun data pribadi nyata pengguna di dalam repository ini.
- Seluruh kueri database menggunakan prepared statements / parameterized queries untuk mencegah SQL injection.
- Seluruh operasi pemindahan saldo, penghapusan relasional, pemulihan backup, dan pencatatan utang/piutang dijalankan dalam transaksi SQLite atomik.
- Berkas backup JSON divalidasi struktur skema dan integritasnya sebelum memodifikasi database aktif.

## Melaporkan Kerentanan

Jika Anda menemukan celah keamanan pada aplikasi ini:

1. Jangan mempublikasikan detail eksploitasi secara terbuka di GitHub Issues sebelum perbaikan tersedia.
2. Laporkan kerentanan melalui fitur **GitHub Security Advisories** pada tab Security repository `https://github.com/hairift/Cash-Flow/security/advisories/new`.
3. Sertakan langkah reproduksi, versi aplikasi terdampak, serta saran mitigasi bila ada.
