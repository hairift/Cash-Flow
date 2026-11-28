export type PeranPengguna =
  | 'umkm'
  | 'pedagang'
  | 'ibu_rumah_tangga'
  | 'mahasiswa'
  | 'karyawan'
  | 'freelancer'
  | 'keluarga'
  | 'pribadi';

export type JenisPenggunaan = 'pribadi' | 'keluarga' | 'usaha';

export type JenisTransaksi = 'pemasukan' | 'pengeluaran' | 'transfer';

export type JenisDompet =
  | 'tunai'
  | 'rekening_bank'
  | 'ewallet'
  | 'usaha'
  | 'pribadi'
  | 'tabungan'
  | 'keluarga';

export type MetodePembayaran =
  | 'Tunai'
  | 'Transfer Bank'
  | 'QRIS'
  | 'E-Wallet'
  | 'Kartu Debit'
  | 'Lainnya';

export type PeriodeAnggaran = 'mingguan' | 'bulanan' | 'usaha';

export type StatusAnggaran = 'aman' | 'mendekati_batas' | 'terlampaui';

export type JenisUtangPiutang = 'utang' | 'piutang';

export type StatusUtangPiutang = 'belum_lunas' | 'cicilan' | 'lunas';

export type FrekuensiBerulang = 'harian' | 'mingguan' | 'bulanan' | 'tahunan';

export type KategoriAset = 'kas_rekening' | 'inventaris_barang' | 'emas_investasi' | 'properti_alat' | 'lainnya';

export type TemaAplikasi = 'terang' | 'gelap';

export type PengurutanTransaksi =
  | 'terbaru'
  | 'terlama'
  | 'nominal_terbesar'
  | 'nominal_terkecil';

export interface InfoPeranPengguna {
  kode: PeranPengguna;
  judul: string;
  subjudul: string;
  jenisPenggunaanBawaan: JenisPenggunaan;
  aktifkanUmkmBawaan: boolean;
  fokusFitur: string;
}

export const DAFTAR_PERAN_PENGGUNA: InfoPeranPengguna[] = [
  {
    kode: 'umkm',
    judul: 'Pelaku UMKM & Usaha Kecil',
    subjudul: 'Catat omzet, HPP, stok, biaya operasional, dan laba bersih.',
    jenisPenggunaanBawaan: 'usaha',
    aktifkanUmkmBawaan: true,
    fokusFitur: 'Pembukuan usaha & pemisahan kas pribadi',
  },
  {
    kode: 'pedagang',
    judul: 'Pedagang & Pemilik Toko',
    subjudul: 'Pantau penjualan harian, kulakan stok, dan margin toko.',
    jenisPenggunaanBawaan: 'usaha',
    aktifkanUmkmBawaan: true,
    fokusFitur: 'Kasir sederhana, stok barang, & utang pelanggan',
  },
  {
    kode: 'ibu_rumah_tangga',
    judul: 'Ibu Rumah Tangga',
    subjudul: 'Atur belanja harian, tagihan rumah, dan pos tabungan.',
    jenisPenggunaanBawaan: 'keluarga',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Anggaran belanja & pengendalian tagihan bulanan',
  },
  {
    kode: 'mahasiswa',
    judul: 'Mahasiswa & Pelajar',
    subjudul: 'Kelola uang saku mingguan, kos, dan target tabungan.',
    jenisPenggunaanBawaan: 'pribadi',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Batas jajan mingguan & target dana darurat',
  },
  {
    kode: 'karyawan',
    judul: 'Pekerja & Karyawan',
    subjudul: 'Kelola gaji bulanan, cicilan rutin, dan rasio tabungan.',
    jenisPenggunaanBawaan: 'pribadi',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Alokasi gaji, cicilan, & arus kas bulanan',
  },
  {
    kode: 'freelancer',
    judul: 'Freelancer & Pekerja Lepas',
    subjudul: 'Catat pemasukan proyek yang dinamis dan tagihan klien.',
    jenisPenggunaanBawaan: 'pribadi',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Piutang proyek & cadangan kas saat sepi order',
  },
  {
    kode: 'keluarga',
    judul: 'Pengelola Keuangan Keluarga',
    subjudul: 'Satukan rekening keluarga, pendidikan anak, dan aset.',
    jenisPenggunaanBawaan: 'keluarga',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Multi-dompet keluarga & anggaran kategori',
  },
  {
    kode: 'pribadi',
    judul: 'Pengguna Keuangan Pribadi',
    subjudul: 'Pencatatan kas masuk dan keluar yang bersih dan cepat.',
    jenisPenggunaanBawaan: 'pribadi',
    aktifkanUmkmBawaan: false,
    fokusFitur: 'Arus kas pribadi & laporan bulanan',
  },
];
