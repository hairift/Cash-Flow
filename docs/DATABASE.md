# Dokumentasi Database SQLite KasTera

Basis data utama menggunakan SQLite lokal (`kastera_keuangan.db`) dengan `PRAGMA foreign_keys = ON`. Seluruh nominal uang disimpan sebagai `TEXT` desimal presisi tetap (dua angka di belakang koma) agar tidak mengalami penyimpangan floating-point.

## Skema & Relasi Tabel (Versi 1)

| Tabel | Kunci Utama | Relasi Kunci Asing | Keterangan |
|---|---|---|---|
| `versi_skema` | `versi` | - | Mencatat riwayat migrasi skema aktif (`1`). |
| `profil_pengguna` | `id` | - | Menyimpan profil, peran (8 pilihan), tema, opsi privasi, dan saklar modul UMKM. |
| `dompet` | `id` | `id_profil -> profil_pengguna(id)` | Menyimpan dompet tunai, rekening, e-wallet, tabungan, keluarga, dan dompet usaha. |
| `kategori` | `id` | `id_profil -> profil_pengguna(id)` | Kategori pemasukan dan pengeluaran beserta ikon & warna. |
| `transaksi` | `id` | `id_profil`, `id_kategori (SET NULL)`, `id_dompet_asal (RESTRICT)`, `id_dompet_tujuan (RESTRICT)` | Menyimpan pemasukan, pengeluaran, transfer, serta snapshot kategori & lampiran bukti foto. |
| `anggaran` | `id` | `id_profil`, `id_kategori (SET NULL)` | Batas pengeluaran mingguan, bulanan, atau usaha per periode. |
| `utang_piutang` | `id` | `id_profil`, `id_dompet_terkait (RESTRICT)` | Catatan kewajiban utang dan tagihan piutang beserta jatuh tempo. |
| `cicilan_utang_piutang` | `id` | `id_utang_piutang`, `id_transaksi`, `id_dompet` | Histori cicilan yang terikat 1-ke-1 dengan tabel `transaksi`. |
| `produk_umkm` | `id` | `id_profil` | Katalog produk UMKM, HPP (`harga_beli`), `harga_jual`, dan `kuantitas_stok`. |
| `penjualan_umkm` | `id` | `id_profil`, `id_transaksi`, `id_produk (SET NULL)` | Mencatat kuantitas terjual, omzet, HPP, dan laba kotor penjualan. |
| `pembelian_umkm` | `id` | `id_profil`, `id_transaksi`, `id_produk (SET NULL)` | Mencatat kulakan stok dari pemasok. |
| `target_tabungan` | `id` | `id_profil`, `id_dompet (SET NULL)` | Target dana tabungan dan progres nominal terkumpul. |
| `aset_pengguna` | `id` | `id_profil` | Daftar aset sederhana pengguna beserta nilai estimasi. |
| `transaksi_berulang` | `id` | `id_profil`, `id_kategori (SET NULL)`, `id_dompet` | Jadwal transaksi harian, mingguan, bulanan, atau tahunan. |
| `catatan_keuangan` | `id` | `id_profil` | Catatan memo keuangan dengan nominal referensi opsional. |

## Indeks Kinerja

- `idx_transaksi_profil_tanggal` pada `(id_profil, tanggal DESC, waktu DESC)`
- `idx_transaksi_kategori` pada `(id_profil, id_kategori)`
- `idx_transaksi_dompet` pada `(id_profil, id_dompet_asal)`
- `idx_anggaran_periode` pada `(id_profil, tahun, bulan)`
- `idx_utang_jatuh_tempo` pada `(id_profil, status, tanggal_jatuh_tempo)`
- `idx_penjualan_umkm_tanggal` pada `(id_profil, tanggal DESC)`
- `idx_pembelian_umkm_tanggal` pada `(id_profil, tanggal DESC)`

## Mekanisme Integritas & Backup

- Seluruh mutasi saldo (catat, ubah, hapus transaksi, transfer, cicilan utang, jual/beli stok UMKM) dijalankan dalam transaksi SQLite atomik (`withExclusiveTransactionAsync`).
- Ekspor backup menghasilkan dokumen JSON versi `1.0.0` dengan checksum SHA-256 atas muatan data. Saat pemulihan, skema dan checksum diverifikasi lebih dahulu sebelum penghapusan dan pengisian ulang seluruh tabel secara atomik.
