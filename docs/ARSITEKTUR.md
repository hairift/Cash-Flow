# Arsitektur Perangkat Lunak KasTera (Cash-Flow)

**KasTera** dibangun menggunakan pendekatan **Clean Architecture** dan pola **MVVM (Model-View-ViewModel)** di atas **React Native (TypeScript)** dengan penyimpanan lokal **SQLite** yang bersifat offline-first.

## Pemisahan Lapisan

Seluruh kode sumber proyek disusun di bawah folder `src/` dengan arah ketergantungan menuju inti domain (lapisan dalam tidak pernah mengimpor lapisan luar):

1. **`src/domain/` (Lapisan Domain Inti)**
   - **`entitas/`**: Definisi entitas keuangan utama (`ProfilPengguna`, `Dompet`, `Kategori`, `Transaksi`, `Anggaran`, `UtangPiutang`, `CicilanUtangPiutang`, `ProdukUmkm`, `PenjualanUmkm`, `PembelianUmkm`, `TargetTabungan`, `AsetPengguna`, `TransaksiBerulang`, `CatatanKeuangan`).
   - **`nilaiObjek/`**: Kelas `NilaiUang` berbasis `decimal.js` (presisi 24 digit, pembulatan `ROUND_HALF_UP`) untuk memastikan seluruh kalkulasi Rupiah bebas galat pembulatan floating-point (`number`).
   - **`aturanBisnis/`**: Fungsi deterministik murni seperti `hitungRingkasanArusKas` (mengecualikan transfer antardompet agar tidak menggandakan arus kas), `evaluasiStatusAnggaran`, `hitungLabaRugiUmkm` (`Omzet - HPP - Biaya Operasional`), dan `evaluasiKondisiKeuangan`.
   - **`repositori/`**: Antarmuka kontrak repositori (`IRepositoriTransaksi`, `IRepositoriDompet`, `IRepositoriKategori`, `IRepositoriAnggaran`, `IRepositoriUtangPiutang`, `IRepositoriUmkm`, `IRepositoriFiturTambahan`, `IRepositoriProfil`, `IRepositoriBackup`).

2. **`src/aplikasi/` (Lapisan Kasus Penggunaan & Validasi)**
   - **`kasusPenggunaan/`**: Pengatur alur bisnis (`KasusPenggunaanTransaksi`, `KasusPenggunaanDompetDanKategori`, `KasusPenggunaanAnggaran`, `KasusPenggunaanUtangPiutang`, `KasusPenggunaanLaporan`, `KasusPenggunaanUmkm`, `KasusPenggunaanBackupRestore`, `KasusPenggunaanFiturTambahan`, `KasusPenggunaanProfilDanBeranda`).
   - **`validasi/`**: Validasi ketat terhadap nominal positif/non-negatif, format tanggal kalender `YYYY-MM-DD`, waktu `HH:mm`, dan kuantitas bulat.
   - **`layanan/`**: Kontrak layanan perangkat (`ILayananNotifikasi`, `ILayananEksporLaporan`, `ILayananKeamanan`, `ILayananPenyimpananBerkas`) serta `KontainerDependensi.ts` sebagai wadah Dependency Injection.

3. **`src/infrastruktur/` (Lapisan Database & Layanan Perangkat)**
   - **`database/`**: `SkemaDatabase.ts`, `KoneksiDatabase.ts`, `DriverExpoSqlite.ts`, dan `DataAwalPeran.ts`.
   - **`repositori/`**: Implementasi SQLite atomik (`RepositoriSqliteBagian1.ts`, `RepositoriSqliteBagian2.ts`) dengan transaksi `withExclusiveTransactionAsync`.
   - **`layanan/`**: Integrasi `expo-notifications`, `expo-print`, `expo-sharing`, `expo-file-system`, `expo-document-picker`, `expo-secure-store`, dan `expo-crypto` dalam `LayananPerangkatLokal.ts`.

4. **`src/presentasi/` (Lapisan Antarmuka & ViewModel)**
   - **`tema/`**: Token semantik bergaya DaisyUI (`TEMA_TERANG_DAISY` berlatar `#F7F5EF` dan `TEMA_GELAP_DAISY` berlatar `#111816`).
   - **`komponen/`**: Komponen UI terpadu (`TombolDaisy`, `KartuDaisy`, `InputTeksDaisy`, `InputNominalRupiahDaisy`, `DropdownPemilihDaisy`, `LencanaDaisy`, `IndikatorMuatDaisy`, `KeadaanKosongDaisy`, `KeadaanErrorDaisy`, `DialogKonfirmasiDaisy`, `LembarBawahDaisy`, `GrafikArusKas`, `ItemTransaksiDaisy`, `IkonAplikasi`, `LogoKasTera`).
   - **`viewmodel/`**: Custom React hooks MVVM (`useBerandaViewModel`, `useTransaksiViewModel`, `useDompetKategoriViewModel`, `useAnggaranViewModel`, `useLaporanViewModel`, `useUtangPiutangViewModel`, `useUmkmViewModel`, `useFiturTambahanViewModel`).
   - **`halaman/` & `navigasi/`**: 16 halaman penuh dan navigator tab bawah + stack.

## Alur Data Penting

- **Transfer Antardompet:** Transaksi dicatat dengan `jenis = 'transfer'`, mengurangi `saldo_saat_ini` pada `id_dompet_asal` dan menambah `saldo_saat_ini` pada `id_dompet_tujuan` di dalam satu transaksi database atomik. Perhitungan pemasukan/pengeluaran bulanan otomatis mengabaikan baris bertipe `transfer`.
- **Utang/Piutang & Buku Kas:** Pembayaran cicilan atau pelunasan melalui `KasusPenggunaanUtangPiutang` memanggil `catatPembayaranAtomik` yang membuat satu entri `cicilan_utang_piutang`, memperbarui `sisa_kewajiban` dan `status`, serta menyisipkan tepat satu baris `transaksi` terikat (`id_referensi_utang`) sehingga saldo dompet tidak pernah tercatat ganda.
- **Preservasi Histori Kategori:** Kolom `id_kategori` memakai `ON DELETE SET NULL`, sedangkan setiap transaksi menyimpan salinan `nama_kategori_tersimpan`, `ikon_kategori_tersimpan`, dan `warna_kategori_tersimpan`.
