import { Dompet, Kategori, ProfilPengguna, Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { JenisDompet, JenisPenggunaan, MetodePembayaran, PeranPengguna, TemaAplikasi } from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  FilterTransaksi,
  IRepositoriDompet,
  IRepositoriKategori,
  IRepositoriProfil,
  IRepositoriTransaksi,
} from '../../domain/repositori/AntarmukaRepositori';
import { IDriverSqlite, KesalahanDatabase, NilaiBindSql } from '../database/KoneksiDatabase';

interface BarisProfil {
  id: string;
  nama_pengguna: string;
  peran: string;
  jenis_penggunaan: string;
  mata_uang: string;
  format_tanggal: string;
  tema: string;
  sembunyikan_saldo: number;
  modul_umkm_aktif: number;
  notifikasi_aktif: number;
  pengingat_harian_aktif: number;
  pengingat_jatuh_tempo_aktif: number;
  peringatan_anggaran_aktif: number;
  ringkasan_berkala_aktif: number;
  pin_aktif: number;
  sudah_onboarding: number;
  dibuat_pada: string;
  diperbarui_pada: string;
}

interface BarisDompet {
  id: string;
  id_profil: string;
  nama: string;
  jenis: string;
  saldo_awal: string;
  saldo_saat_ini: string;
  apakah_dompet_usaha: number;
  warna: string;
  ikon: string;
  aktif: number;
  dibuat_pada: string;
}

interface BarisKategori {
  id: string;
  id_profil: string;
  nama: string;
  jenis: 'pemasukan' | 'pengeluaran';
  ikon: string;
  warna: string;
  bawaan: number;
  aktif: number;
  dibuat_pada: string;
}

interface BarisTransaksi {
  id: string;
  id_profil: string;
  jenis: 'pemasukan' | 'pengeluaran' | 'transfer';
  nominal: string;
  id_kategori: string | null;
  nama_kategori_tersimpan: string;
  ikon_kategori_tersimpan: string;
  warna_kategori_tersimpan: string;
  id_dompet_asal: string;
  nama_dompet_asal: string | null;
  id_dompet_tujuan: string | null;
  nama_dompet_tujuan: string | null;
  tanggal: string;
  waktu: string;
  sumber_pemasukan: string;
  penerima: string;
  metode_pembayaran: string;
  catatan: string;
  uri_foto_bukti: string | null;
  apakah_transaksi_usaha: number;
  jenis_khusus_umkm: 'penjualan' | 'pembelian_stok' | 'modal_usaha' | 'biaya_operasional' | null;
  id_referensi_utang: string | null;
  dibuat_pada: string;
  diperbarui_pada: string;
}

function petakanProfil(b: BarisProfil): ProfilPengguna {
  return {
    id: b.id,
    namaPengguna: b.nama_pengguna,
    peran: b.peran as PeranPengguna,
    jenisPenggunaan: b.jenis_penggunaan as JenisPenggunaan,
    mataUang: b.mata_uang,
    formatTanggal: b.format_tanggal,
    tema: b.tema as TemaAplikasi,
    sembunyikanSaldo: b.sembunyikan_saldo === 1,
    modulUmkmAktif: b.modul_umkm_aktif === 1,
    notifikasiAktif: b.notifikasi_aktif === 1,
    pengingatHarianAktif: b.pengingat_harian_aktif === 1,
    pengingatJatuhTempoAktif: b.pengingat_jatuh_tempo_aktif === 1,
    peringatanAnggaranAktif: b.peringatan_anggaran_aktif === 1,
    ringkasanBerkalaAktif: b.ringkasan_berkala_aktif === 1,
    pinAktif: b.pin_aktif === 1,
    sudahOnboarding: b.sudah_onboarding === 1,
    dibuatPada: b.dibuat_pada,
    diperbaruiPada: b.diperbarui_pada,
  };
}

function petakanDompet(b: BarisDompet): Dompet {
  return {
    id: b.id,
    idProfil: b.id_profil,
    nama: b.nama,
    jenis: b.jenis as JenisDompet,
    saldoAwal: NilaiUang.dariString(b.saldo_awal),
    saldoSaatIni: NilaiUang.dariString(b.saldo_saat_ini),
    apakahDompetUsaha: b.apakah_dompet_usaha === 1,
    warna: b.warna,
    ikon: b.ikon,
    aktif: b.aktif === 1,
    dibuatPada: b.dibuat_pada,
  };
}

function petakanKategori(b: BarisKategori): Kategori {
  return {
    id: b.id,
    idProfil: b.id_profil,
    nama: b.nama,
    jenis: b.jenis,
    ikon: b.ikon,
    warna: b.warna,
    bawaan: b.bawaan === 1,
    aktif: b.aktif === 1,
    dibuatPada: b.dibuat_pada,
  };
}

function petakanTransaksi(b: BarisTransaksi): Transaksi {
  return {
    id: b.id,
    idProfil: b.id_profil,
    jenis: b.jenis,
    nominal: NilaiUang.dariString(b.nominal),
    idKategori: b.id_kategori,
    namaKategoriTersimpan: b.nama_kategori_tersimpan,
    ikonKategoriTersimpan: b.ikon_kategori_tersimpan,
    warnaKategoriTersimpan: b.warna_kategori_tersimpan,
    idDompetAsal: b.id_dompet_asal,
    namaDompetAsal: b.nama_dompet_asal ?? undefined,
    idDompetTujuan: b.id_dompet_tujuan,
    namaDompetTujuan: b.nama_dompet_tujuan,
    tanggal: b.tanggal,
    waktu: b.waktu,
    sumberPemasukan: b.sumber_pemasukan,
    penerima: b.penerima,
    metodePembayaran: b.metode_pembayaran as MetodePembayaran,
    catatan: b.catatan,
    uriFotoBukti: b.uri_foto_bukti,
    apakahTransaksiUsaha: b.apakah_transaksi_usaha === 1,
    jenisKhususUmkm: b.jenis_khusus_umkm,
    idReferensiUtang: b.id_referensi_utang,
    dibuatPada: b.dibuat_pada,
    diperbaruiPada: b.diperbarui_pada,
  };
}

export class RepositoriProfilSqlite implements IRepositoriProfil {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilSemuaProfil(): Promise<ProfilPengguna[]> {
    const baris = await this.driver.ambilBanyak<BarisProfil>(
      'SELECT * FROM profil_pengguna ORDER BY dibuat_pada ASC;',
    );
    return baris.map(petakanProfil);
  }

  async ambilProfilAktif(): Promise<ProfilPengguna | null> {
    let baris = await this.driver.ambilSatu<BarisProfil>(
      'SELECT * FROM profil_pengguna WHERE adalah_aktif = 1 LIMIT 1;',
    );
    if (!baris) {
      baris = await this.driver.ambilSatu<BarisProfil>(
        'SELECT * FROM profil_pengguna ORDER BY dibuat_pada ASC LIMIT 1;',
      );
    }
    return baris ? petakanProfil(baris) : null;
  }

  async simpanProfil(profil: ProfilPengguna): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO profil_pengguna (
        id, nama_pengguna, peran, jenis_penggunaan, mata_uang, format_tanggal, tema,
        sembunyikan_saldo, modul_umkm_aktif, notifikasi_aktif, pengingat_harian_aktif,
        pengingat_jatuh_tempo_aktif, peringatan_anggaran_aktif, ringkasan_berkala_aktif,
        pin_aktif, sudah_onboarding, adalah_aktif, dibuat_pada, diperbarui_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        profil.id,
        profil.namaPengguna,
        profil.peran,
        profil.jenisPenggunaan,
        profil.mataUang,
        profil.formatTanggal,
        profil.tema,
        profil.sembunyikanSaldo ? 1 : 0,
        profil.modulUmkmAktif ? 1 : 0,
        profil.notifikasiAktif ? 1 : 0,
        profil.pengingatHarianAktif ? 1 : 0,
        profil.pengingatJatuhTempoAktif ? 1 : 0,
        profil.peringatanAnggaranAktif ? 1 : 0,
        profil.ringkasanBerkalaAktif ? 1 : 0,
        profil.pinAktif ? 1 : 0,
        profil.sudahOnboarding ? 1 : 0,
        0,
        profil.dibuatPada,
        profil.diperbaruiPada,
      ],
    );
  }

  async perbaruiProfil(profil: ProfilPengguna): Promise<void> {
    await this.driver.jalankanEksekusi(
      `UPDATE profil_pengguna SET
        nama_pengguna = ?, peran = ?, jenis_penggunaan = ?, mata_uang = ?, format_tanggal = ?,
        tema = ?, sembunyikan_saldo = ?, modul_umkm_aktif = ?, notifikasi_aktif = ?,
        pengingat_harian_aktif = ?, pengingat_jatuh_tempo_aktif = ?, peringatan_anggaran_aktif = ?,
        ringkasan_berkala_aktif = ?, pin_aktif = ?, sudah_onboarding = ?, diperbarui_pada = ?
      WHERE id = ?;`,
      [
        profil.namaPengguna,
        profil.peran,
        profil.jenisPenggunaan,
        profil.mataUang,
        profil.formatTanggal,
        profil.tema,
        profil.sembunyikanSaldo ? 1 : 0,
        profil.modulUmkmAktif ? 1 : 0,
        profil.notifikasiAktif ? 1 : 0,
        profil.pengingatHarianAktif ? 1 : 0,
        profil.pengingatJatuhTempoAktif ? 1 : 0,
        profil.peringatanAnggaranAktif ? 1 : 0,
        profil.ringkasanBerkalaAktif ? 1 : 0,
        profil.pinAktif ? 1 : 0,
        profil.sudahOnboarding ? 1 : 0,
        profil.diperbaruiPada,
        profil.id,
      ],
    );
  }

  async aturProfilAktif(idProfil: string): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      await this.driver.jalankanEksekusi('UPDATE profil_pengguna SET adalah_aktif = 0;');
      await this.driver.jalankanEksekusi('UPDATE profil_pengguna SET adalah_aktif = 1 WHERE id = ?;', [
        idProfil,
      ]);
    });
  }
}

export class RepositoriDompetSqlite implements IRepositoriDompet {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilSemua(idProfil: string, hanyaAktif = true): Promise<Dompet[]> {
    const syaratAktif = hanyaAktif ? 'AND aktif = 1' : '';
    const baris = await this.driver.ambilBanyak<BarisDompet>(
      `SELECT * FROM dompet WHERE id_profil = ? ${syaratAktif} ORDER BY dibuat_pada ASC;`,
      [idProfil],
    );
    return baris.map(petakanDompet);
  }

  async ambilBerdasarkanId(idDompet: string): Promise<Dompet | null> {
    const baris = await this.driver.ambilSatu<BarisDompet>('SELECT * FROM dompet WHERE id = ?;', [
      idDompet,
    ]);
    return baris ? petakanDompet(baris) : null;
  }

  async simpan(dompet: Dompet): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO dompet (
        id, id_profil, nama, jenis, saldo_awal, saldo_saat_ini, apakah_dompet_usaha, warna, ikon, aktif, dibuat_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        dompet.id,
        dompet.idProfil,
        dompet.nama,
        dompet.jenis,
        dompet.saldoAwal.keStringDesimal(),
        dompet.saldoSaatIni.keStringDesimal(),
        dompet.apakahDompetUsaha ? 1 : 0,
        dompet.warna,
        dompet.ikon,
        dompet.aktif ? 1 : 0,
        dompet.dibuatPada,
      ],
    );
  }

  async perbarui(dompet: Dompet): Promise<void> {
    await this.driver.jalankanEksekusi(
      `UPDATE dompet SET
        nama = ?, jenis = ?, saldo_awal = ?, saldo_saat_ini = ?,
        apakah_dompet_usaha = ?, warna = ?, ikon = ?, aktif = ?
      WHERE id = ?;`,
      [
        dompet.nama,
        dompet.jenis,
        dompet.saldoAwal.keStringDesimal(),
        dompet.saldoSaatIni.keStringDesimal(),
        dompet.apakahDompetUsaha ? 1 : 0,
        dompet.warna,
        dompet.ikon,
        dompet.aktif ? 1 : 0,
        dompet.id,
      ],
    );
  }

  async hitungTransaksiTerkait(idDompet: string): Promise<number> {
    const hasil = await this.driver.ambilSatu<{ jumlah: number }>(
      'SELECT COUNT(*) AS jumlah FROM transaksi WHERE id_dompet_asal = ? OR id_dompet_tujuan = ?;',
      [idDompet, idDompet],
    );
    return hasil?.jumlah ?? 0;
  }

  async hapus(idDompet: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM dompet WHERE id = ?;', [idDompet]);
  }
}

export class RepositoriKategoriSqlite implements IRepositoriKategori {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilSemua(idProfil: string, jenis?: 'pemasukan' | 'pengeluaran'): Promise<Kategori[]> {
    const sql = jenis
      ? 'SELECT * FROM kategori WHERE id_profil = ? AND jenis = ? AND aktif = 1 ORDER BY bawaan DESC, nama ASC;'
      : 'SELECT * FROM kategori WHERE id_profil = ? AND aktif = 1 ORDER BY jenis ASC, bawaan DESC, nama ASC;';
    const params = jenis ? [idProfil, jenis] : [idProfil];
    const baris = await this.driver.ambilBanyak<BarisKategori>(sql, params);
    return baris.map(petakanKategori);
  }

  async ambilBerdasarkanId(idKategori: string): Promise<Kategori | null> {
    const baris = await this.driver.ambilSatu<BarisKategori>(
      'SELECT * FROM kategori WHERE id = ?;',
      [idKategori],
    );
    return baris ? petakanKategori(baris) : null;
  }

  async simpan(kategori: Kategori): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO kategori (id, id_profil, nama, jenis, ikon, warna, bawaan, aktif, dibuat_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        kategori.id,
        kategori.idProfil,
        kategori.nama,
        kategori.jenis,
        kategori.ikon,
        kategori.warna,
        kategori.bawaan ? 1 : 0,
        kategori.aktif ? 1 : 0,
        kategori.dibuatPada,
      ],
    );
  }

  async perbarui(kategori: Kategori): Promise<void> {
    await this.driver.jalankanEksekusi(
      'UPDATE kategori SET nama = ?, ikon = ?, warna = ? WHERE id = ?;',
      [kategori.nama, kategori.ikon, kategori.warna, kategori.id],
    );
  }

  async hitungTransaksiTerkait(idKategori: string): Promise<number> {
    const hasil = await this.driver.ambilSatu<{ jumlah: number }>(
      'SELECT COUNT(*) AS jumlah FROM transaksi WHERE id_kategori = ?;',
      [idKategori],
    );
    return hasil?.jumlah ?? 0;
  }

  async hapus(idKategori: string): Promise<void> {
    // Kunci asing ON DELETE SET NULL otomatis menjaga riwayat transaksi lama
    await this.driver.jalankanEksekusi('DELETE FROM kategori WHERE id = ?;', [idKategori]);
  }
}

export async function sesuaikanSaldoDompet(
  driver: IDriverSqlite,
  idDompet: string,
  selisih: NilaiUang,
): Promise<void> {
  const baris = await driver.ambilSatu<{ saldo_saat_ini: string }>(
    'SELECT saldo_saat_ini FROM dompet WHERE id = ?;',
    [idDompet],
  );
  if (!baris) {
    throw new KesalahanDatabase(`Dompet ${idDompet} tidak ditemukan saat penyesuaian saldo.`);
  }
  const saldoBaru = NilaiUang.dariString(baris.saldo_saat_ini).tambah(selisih);
  await driver.jalankanEksekusi('UPDATE dompet SET saldo_saat_ini = ? WHERE id = ?;', [
    saldoBaru.keStringDesimal(),
    idDompet,
  ]);
}

export async function terapkanEfekSaldoTransaksi(
  driver: IDriverSqlite,
  tx: Transaksi,
  arah: 1 | -1,
): Promise<void> {
  const faktor = tx.nominal.kali(arah);
  if (tx.jenis === 'pemasukan') {
    await sesuaikanSaldoDompet(driver, tx.idDompetAsal, faktor);
  } else if (tx.jenis === 'pengeluaran') {
    await sesuaikanSaldoDompet(driver, tx.idDompetAsal, faktor.kali(-1));
  } else if (tx.jenis === 'transfer' && tx.idDompetTujuan) {
    await sesuaikanSaldoDompet(driver, tx.idDompetAsal, faktor.kali(-1));
    await sesuaikanSaldoDompet(driver, tx.idDompetTujuan, faktor);
  }
}

export class RepositoriTransaksiSqlite implements IRepositoriTransaksi {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilDaftar(idProfil: string, filter?: FilterTransaksi): Promise<Transaksi[]> {
    const syarat: string[] = ['t.id_profil = ?'];
    const params: NilaiBindSql[] = [idProfil];

    if (filter?.jenis && filter.jenis !== 'semua') {
      syarat.push('t.jenis = ?');
      params.push(filter.jenis);
    }
    if (filter?.idKategori) {
      syarat.push('t.id_kategori = ?');
      params.push(filter.idKategori);
    }
    if (filter?.idDompet) {
      syarat.push('(t.id_dompet_asal = ? OR t.id_dompet_tujuan = ?)');
      params.push(filter.idDompet, filter.idDompet);
    }
    if (filter?.tanggalMulai) {
      syarat.push('t.tanggal >= ?');
      params.push(filter.tanggalMulai);
    }
    if (filter?.tanggalSelesai) {
      syarat.push('t.tanggal <= ?');
      params.push(filter.tanggalSelesai);
    }
    if (filter?.khususUsaha) {
      syarat.push('t.apakah_transaksi_usaha = 1');
    }

    let urutSql = 't.tanggal DESC, t.waktu DESC, t.dibuat_pada DESC';
    if (filter?.urutan === 'terlama') {
      urutSql = 't.tanggal ASC, t.waktu ASC, t.dibuat_pada ASC';
    } else if (filter?.urutan === 'nominal_terbesar') {
      urutSql = 'CAST(t.nominal AS REAL) DESC, t.tanggal DESC';
    } else if (filter?.urutan === 'nominal_terkecil') {
      urutSql = 'CAST(t.nominal AS REAL) ASC, t.tanggal DESC';
    }

    const baris = await this.driver.ambilBanyak<BarisTransaksi>(
      `SELECT t.*, da.nama AS nama_dompet_asal, dt.nama AS nama_dompet_tujuan
       FROM transaksi t
       LEFT JOIN dompet da ON da.id = t.id_dompet_asal
       LEFT JOIN dompet dt ON dt.id = t.id_dompet_tujuan
       WHERE ${syarat.join(' AND ')}
       ORDER BY ${urutSql};`,
      params,
    );

    let hasil = baris.map(petakanTransaksi);

    // Filter kata kunci & nominal dilakukan terukur agar mencakup kategori snapshot, nominal, dan catatan
    if (filter?.kataKunci && filter.kataKunci.trim()) {
      const cari = filter.kataKunci.trim().toLowerCase();
      hasil = hasil.filter(
        (tx) =>
          tx.catatan.toLowerCase().includes(cari) ||
          tx.namaKategoriTersimpan.toLowerCase().includes(cari) ||
          tx.sumberPemasukan.toLowerCase().includes(cari) ||
          tx.penerima.toLowerCase().includes(cari) ||
          (tx.namaDompetAsal ?? '').toLowerCase().includes(cari) ||
          tx.nominal.keRupiah().toLowerCase().includes(cari) ||
          tx.nominal.keStringDesimal().includes(cari) ||
          tx.tanggal.includes(cari),
      );
    }

    return hasil;
  }

  async ambilBerdasarkanId(idTransaksi: string): Promise<Transaksi | null> {
    const baris = await this.driver.ambilSatu<BarisTransaksi>(
      `SELECT t.*, da.nama AS nama_dompet_asal, dt.nama AS nama_dompet_tujuan
       FROM transaksi t
       LEFT JOIN dompet da ON da.id = t.id_dompet_asal
       LEFT JOIN dompet dt ON dt.id = t.id_dompet_tujuan
       WHERE t.id = ?;`,
      [idTransaksi],
    );
    return baris ? petakanTransaksi(baris) : null;
  }

  async catatTransaksiAtomik(transaksi: Transaksi): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      await insertTransaksi(this.driver, transaksi);
      await terapkanEfekSaldoTransaksi(this.driver, transaksi, 1);
    });
  }

  async perbaruiTransaksiAtomik(transaksiLama: Transaksi, transaksiBaru: Transaksi): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      await terapkanEfekSaldoTransaksi(this.driver, transaksiLama, -1);
      await this.driver.jalankanEksekusi(
        `UPDATE transaksi SET
          nominal = ?, id_kategori = ?, nama_kategori_tersimpan = ?, ikon_kategori_tersimpan = ?,
          warna_kategori_tersimpan = ?, id_dompet_asal = ?, tanggal = ?, waktu = ?,
          sumber_pemasukan = ?, penerima = ?, metode_pembayaran = ?, catatan = ?,
          uri_foto_bukti = ?, diperbarui_pada = ?
        WHERE id = ?;`,
        [
          transaksiBaru.nominal.keStringDesimal(),
          transaksiBaru.idKategori,
          transaksiBaru.namaKategoriTersimpan,
          transaksiBaru.ikonKategoriTersimpan,
          transaksiBaru.warnaKategoriTersimpan,
          transaksiBaru.idDompetAsal,
          transaksiBaru.tanggal,
          transaksiBaru.waktu,
          transaksiBaru.sumberPemasukan,
          transaksiBaru.penerima,
          transaksiBaru.metodePembayaran,
          transaksiBaru.catatan,
          transaksiBaru.uriFotoBukti,
          transaksiBaru.diperbaruiPada,
          transaksiBaru.id,
        ],
      );
      await terapkanEfekSaldoTransaksi(this.driver, transaksiBaru, 1);
    });
  }

  async hapusTransaksiAtomik(idTransaksi: string): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      const lama = await this.ambilBerdasarkanId(idTransaksi);
      if (!lama) {
        return;
      }
      await terapkanEfekSaldoTransaksi(this.driver, lama, -1);
      await this.driver.jalankanEksekusi('DELETE FROM transaksi WHERE id = ?;', [idTransaksi]);
    });
  }
}

export async function insertTransaksi(driver: IDriverSqlite, tx: Transaksi): Promise<void> {
  await driver.jalankanEksekusi(
    `INSERT INTO transaksi (
      id, id_profil, jenis, nominal, id_kategori, nama_kategori_tersimpan,
      ikon_kategori_tersimpan, warna_kategori_tersimpan, id_dompet_asal, id_dompet_tujuan,
      tanggal, waktu, sumber_pemasukan, penerima, metode_pembayaran, catatan, uri_foto_bukti,
      apakah_transaksi_usaha, jenis_khusus_umkm, id_referensi_utang, dibuat_pada, diperbarui_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      tx.id,
      tx.idProfil,
      tx.jenis,
      tx.nominal.keStringDesimal(),
      tx.idKategori,
      tx.namaKategoriTersimpan,
      tx.ikonKategoriTersimpan,
      tx.warnaKategoriTersimpan,
      tx.idDompetAsal,
      tx.idDompetTujuan,
      tx.tanggal,
      tx.waktu,
      tx.sumberPemasukan,
      tx.penerima,
      tx.metodePembayaran,
      tx.catatan,
      tx.uriFotoBukti,
      tx.apakahTransaksiUsaha ? 1 : 0,
      tx.jenisKhususUmkm,
      tx.idReferensiUtang,
      tx.dibuatPada,
      tx.diperbaruiPada,
    ],
  );
}
