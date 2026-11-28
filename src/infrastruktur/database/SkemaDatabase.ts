/**
 * Definisi DDL SQLite versi 1 dengan relasi kunci asing, indeks pencarian, dan mekanisme migrasi.
 * Nominal uang disimpan sebagai TEXT desimal presisi tetap (2 angka belakang koma) untuk mencegah
 * ketidaktelitian IEEE-754 floating-point pada SQLite REAL.
 */
export const VERSI_SKEMA_SAAT_INI = 1;

export const SKEMA_TABEL_V1: string[] = [
  `CREATE TABLE IF NOT EXISTS versi_skema (
    versi INTEGER PRIMARY KEY NOT NULL,
    diterapkan_pada TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS profil_pengguna (
    id TEXT PRIMARY KEY NOT NULL,
    nama_pengguna TEXT NOT NULL,
    peran TEXT NOT NULL,
    jenis_penggunaan TEXT NOT NULL,
    mata_uang TEXT NOT NULL DEFAULT 'IDR',
    format_tanggal TEXT NOT NULL DEFAULT 'DD MMMM YYYY',
    tema TEXT NOT NULL DEFAULT 'terang',
    sembunyikan_saldo INTEGER NOT NULL DEFAULT 0,
    modul_umkm_aktif INTEGER NOT NULL DEFAULT 0,
    notifikasi_aktif INTEGER NOT NULL DEFAULT 1,
    pengingat_harian_aktif INTEGER NOT NULL DEFAULT 1,
    pengingat_jatuh_tempo_aktif INTEGER NOT NULL DEFAULT 1,
    peringatan_anggaran_aktif INTEGER NOT NULL DEFAULT 1,
    ringkasan_berkala_aktif INTEGER NOT NULL DEFAULT 0,
    pin_aktif INTEGER NOT NULL DEFAULT 0,
    sudah_onboarding INTEGER NOT NULL DEFAULT 1,
    adalah_aktif INTEGER NOT NULL DEFAULT 0,
    dibuat_pada TEXT NOT NULL,
    diperbarui_pada TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS dompet (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    nama TEXT NOT NULL,
    jenis TEXT NOT NULL,
    saldo_awal TEXT NOT NULL,
    saldo_saat_ini TEXT NOT NULL,
    apakah_dompet_usaha INTEGER NOT NULL DEFAULT 0,
    warna TEXT NOT NULL,
    ikon TEXT NOT NULL,
    aktif INTEGER NOT NULL DEFAULT 1,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS kategori (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    nama TEXT NOT NULL,
    jenis TEXT NOT NULL CHECK (jenis IN ('pemasukan', 'pengeluaran')),
    ikon TEXT NOT NULL,
    warna TEXT NOT NULL,
    bawaan INTEGER NOT NULL DEFAULT 0,
    aktif INTEGER NOT NULL DEFAULT 1,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS transaksi (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    jenis TEXT NOT NULL CHECK (jenis IN ('pemasukan', 'pengeluaran', 'transfer')),
    nominal TEXT NOT NULL,
    id_kategori TEXT NULL,
    nama_kategori_tersimpan TEXT NOT NULL,
    ikon_kategori_tersimpan TEXT NOT NULL,
    warna_kategori_tersimpan TEXT NOT NULL,
    id_dompet_asal TEXT NOT NULL,
    id_dompet_tujuan TEXT NULL,
    tanggal TEXT NOT NULL,
    waktu TEXT NOT NULL,
    sumber_pemasukan TEXT NOT NULL DEFAULT '',
    penerima TEXT NOT NULL DEFAULT '',
    metode_pembayaran TEXT NOT NULL,
    catatan TEXT NOT NULL DEFAULT '',
    uri_foto_bukti TEXT NULL,
    apakah_transaksi_usaha INTEGER NOT NULL DEFAULT 0,
    jenis_khusus_umkm TEXT NULL,
    id_referensi_utang TEXT NULL,
    dibuat_pada TEXT NOT NULL,
    diperbarui_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_kategori) REFERENCES kategori(id) ON DELETE SET NULL,
    FOREIGN KEY (id_dompet_asal) REFERENCES dompet(id) ON DELETE RESTRICT,
    FOREIGN KEY (id_dompet_tujuan) REFERENCES dompet(id) ON DELETE RESTRICT
  );`,

  `CREATE TABLE IF NOT EXISTS anggaran (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    nama TEXT NOT NULL,
    periode TEXT NOT NULL CHECK (periode IN ('mingguan', 'bulanan', 'usaha')),
    id_kategori TEXT NULL,
    batas_nominal TEXT NOT NULL,
    apakah_anggaran_usaha INTEGER NOT NULL DEFAULT 0,
    bulan INTEGER NOT NULL,
    tahun INTEGER NOT NULL,
    minggu_ke INTEGER NULL,
    aktif INTEGER NOT NULL DEFAULT 1,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_kategori) REFERENCES kategori(id) ON DELETE SET NULL
  );`,

  `CREATE TABLE IF NOT EXISTS utang_piutang (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    jenis TEXT NOT NULL CHECK (jenis IN ('utang', 'piutang')),
    nama_pihak TEXT NOT NULL,
    nominal_total TEXT NOT NULL,
    sisa_kewajiban TEXT NOT NULL,
    tanggal_transaksi TEXT NOT NULL,
    tanggal_jatuh_tempo TEXT NOT NULL,
    deskripsi TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL CHECK (status IN ('belum_lunas', 'cicilan', 'lunas')),
    id_dompet_terkait TEXT NOT NULL,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_dompet_terkait) REFERENCES dompet(id) ON DELETE RESTRICT
  );`,

  `CREATE TABLE IF NOT EXISTS cicilan_utang_piutang (
    id TEXT PRIMARY KEY NOT NULL,
    id_utang_piutang TEXT NOT NULL,
    id_transaksi TEXT NOT NULL,
    id_dompet TEXT NOT NULL,
    nominal TEXT NOT NULL,
    tanggal TEXT NOT NULL,
    catatan TEXT NOT NULL DEFAULT '',
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_utang_piutang) REFERENCES utang_piutang(id) ON DELETE CASCADE,
    FOREIGN KEY (id_transaksi) REFERENCES transaksi(id) ON DELETE CASCADE,
    FOREIGN KEY (id_dompet) REFERENCES dompet(id) ON DELETE RESTRICT
  );`,

  `CREATE TABLE IF NOT EXISTS produk_umkm (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    kode_sku TEXT NOT NULL,
    nama TEXT NOT NULL,
    satuan TEXT NOT NULL,
    harga_beli TEXT NOT NULL,
    harga_jual TEXT NOT NULL,
    kuantitas_stok INTEGER NOT NULL DEFAULT 0,
    stok_minimum INTEGER NOT NULL DEFAULT 5,
    aktif INTEGER NOT NULL DEFAULT 1,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS penjualan_umkm (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    id_transaksi TEXT NOT NULL,
    id_produk TEXT NULL,
    nama_produk_tersimpan TEXT NOT NULL,
    kuantitas INTEGER NOT NULL,
    harga_jual_satuan TEXT NOT NULL,
    harga_beli_satuan TEXT NOT NULL,
    total_omzet TEXT NOT NULL,
    total_hpp TEXT NOT NULL,
    laba_kotor TEXT NOT NULL,
    tanggal TEXT NOT NULL,
    catatan TEXT NOT NULL DEFAULT '',
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_transaksi) REFERENCES transaksi(id) ON DELETE CASCADE,
    FOREIGN KEY (id_produk) REFERENCES produk_umkm(id) ON DELETE SET NULL
  );`,

  `CREATE TABLE IF NOT EXISTS pembelian_umkm (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    id_transaksi TEXT NOT NULL,
    id_produk TEXT NULL,
    nama_produk_tersimpan TEXT NOT NULL,
    pemasok TEXT NOT NULL,
    kuantitas INTEGER NOT NULL,
    harga_beli_satuan TEXT NOT NULL,
    total_pembelian TEXT NOT NULL,
    tanggal TEXT NOT NULL,
    catatan TEXT NOT NULL DEFAULT '',
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_transaksi) REFERENCES transaksi(id) ON DELETE CASCADE,
    FOREIGN KEY (id_produk) REFERENCES produk_umkm(id) ON DELETE SET NULL
  );`,

  `CREATE TABLE IF NOT EXISTS target_tabungan (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    nama TEXT NOT NULL,
    nominal_target TEXT NOT NULL,
    nominal_terkumpul TEXT NOT NULL,
    tanggal_target TEXT NOT NULL,
    id_dompet TEXT NULL,
    selesai INTEGER NOT NULL DEFAULT 0,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_dompet) REFERENCES dompet(id) ON DELETE SET NULL
  );`,

  `CREATE TABLE IF NOT EXISTS aset_pengguna (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    nama TEXT NOT NULL,
    kategori TEXT NOT NULL,
    nilai_estimasi TEXT NOT NULL,
    tanggal_perolehan TEXT NOT NULL,
    catatan TEXT NOT NULL DEFAULT '',
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS transaksi_berulang (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    judul TEXT NOT NULL,
    jenis TEXT NOT NULL CHECK (jenis IN ('pemasukan', 'pengeluaran')),
    nominal TEXT NOT NULL,
    id_kategori TEXT NULL,
    id_dompet TEXT NOT NULL,
    frekuensi TEXT NOT NULL CHECK (frekuensi IN ('harian', 'mingguan', 'bulanan', 'tahunan')),
    tanggal_berikutnya TEXT NOT NULL,
    aktif INTEGER NOT NULL DEFAULT 1,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE,
    FOREIGN KEY (id_kategori) REFERENCES kategori(id) ON DELETE SET NULL,
    FOREIGN KEY (id_dompet) REFERENCES dompet(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS catatan_keuangan (
    id TEXT PRIMARY KEY NOT NULL,
    id_profil TEXT NOT NULL,
    judul TEXT NOT NULL,
    isi TEXT NOT NULL,
    tanggal TEXT NOT NULL,
    nominal_referensi TEXT NULL,
    dibuat_pada TEXT NOT NULL,
    FOREIGN KEY (id_profil) REFERENCES profil_pengguna(id) ON DELETE CASCADE
  );`,

  // Indeks untuk mempercepat filter beranda, pencarian transaksi, dan laporan keuangan
  `CREATE INDEX IF NOT EXISTS idx_transaksi_profil_tanggal ON transaksi (id_profil, tanggal DESC, waktu DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_transaksi_kategori ON transaksi (id_profil, id_kategori);`,
  `CREATE INDEX IF NOT EXISTS idx_transaksi_dompet ON transaksi (id_profil, id_dompet_asal);`,
  `CREATE INDEX IF NOT EXISTS idx_anggaran_periode ON anggaran (id_profil, tahun, bulan);`,
  `CREATE INDEX IF NOT EXISTS idx_utang_jatuh_tempo ON utang_piutang (id_profil, status, tanggal_jatuh_tempo);`,
  `CREATE INDEX IF NOT EXISTS idx_penjualan_umkm_tanggal ON penjualan_umkm (id_profil, tanggal DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_pembelian_umkm_tanggal ON pembelian_umkm (id_profil, tanggal DESC);`,
];
