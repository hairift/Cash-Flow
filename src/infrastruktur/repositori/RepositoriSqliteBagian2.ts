import {
  Anggaran,
  AsetPengguna,
  CatatanKeuangan,
  CicilanUtangPiutang,
  PembelianUmkm,
  PenjualanUmkm,
  ProdukUmkm,
  RiwayatAnggaran,
  TargetTabungan,
  Transaksi,
  TransaksiBerulang,
  UtangPiutang,
} from '../../domain/entitas/EntitasKeuangan';
import {
  FrekuensiBerulang,
  JenisUtangPiutang,
  KategoriAset,
  PeriodeAnggaran,
  StatusUtangPiutang,
} from '../../domain/entitas/TipeUmum';
import { evaluasiStatusAnggaran } from '../../domain/aturanBisnis/AturanKeuangan';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  IRepositoriAnggaran,
  IRepositoriBackup,
  IRepositoriFiturTambahan,
  IRepositoriUmkm,
  IRepositoriUtangPiutang,
} from '../../domain/repositori/AntarmukaRepositori';
import { ambilRentangBulan, namaBulanIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { IDriverSqlite, NilaiBindSql } from '../database/KoneksiDatabase';
import { insertTransaksi, terapkanEfekSaldoTransaksi } from './RepositoriSqliteBagian1';

export class RepositoriAnggaranSqlite implements IRepositoriAnggaran {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilBerdasarkanPeriode(idProfil: string, bulan: number, tahun: number): Promise<Anggaran[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      nama: string;
      periode: PeriodeAnggaran;
      id_kategori: string | null;
      nama_kategori: string | null;
      batas_nominal: string;
      apakah_anggaran_usaha: number;
      bulan: number;
      tahun: number;
      minggu_ke: number | null;
      aktif: number;
      dibuat_pada: string;
    }>(
      `SELECT a.*, k.nama AS nama_kategori
       FROM anggaran a
       LEFT JOIN kategori k ON k.id = a.id_kategori
       WHERE a.id_profil = ? AND a.bulan = ? AND a.tahun = ? AND a.aktif = 1
       ORDER BY a.dibuat_pada ASC;`,
      [idProfil, bulan, tahun],
    );

    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      nama: b.nama,
      periode: b.periode,
      idKategori: b.id_kategori,
      namaKategori: b.nama_kategori ?? 'Semua Kategori Pengeluaran',
      batasNominal: NilaiUang.dariString(b.batas_nominal),
      terpakaiNominal: NilaiUang.nol(),
      persentaseTerpakai: 0,
      status: 'aman',
      apakahAnggaranUsaha: b.apakah_anggaran_usaha === 1,
      bulan: b.bulan,
      tahun: b.tahun,
      mingguKe: b.minggu_ke,
      aktif: b.aktif === 1,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async hitungTerpakai(
    idProfil: string,
    _periode: PeriodeAnggaran,
    idKategori: string | null,
    apakahAnggaranUsaha: boolean,
    tanggalMulai: string,
    tanggalSelesai: string,
  ): Promise<string> {
    const syarat: string[] = [
      'id_profil = ?',
      "jenis = 'pengeluaran'",
      'tanggal >= ?',
      'tanggal <= ?',
    ];
    const params: NilaiBindSql[] = [idProfil, tanggalMulai, tanggalSelesai];

    if (idKategori) {
      syarat.push('id_kategori = ?');
      params.push(idKategori);
    }
    if (apakahAnggaranUsaha) {
      syarat.push('apakah_transaksi_usaha = 1');
    }

    const daftar = await this.driver.ambilBanyak<{ nominal: string }>(
      `SELECT nominal FROM transaksi WHERE ${syarat.join(' AND ')};`,
      params,
    );

    const total = daftar.reduce((acc, item) => acc.tambah(NilaiUang.dariString(item.nominal)), NilaiUang.nol());
    return total.keStringDesimal();
  }

  async ambilRiwayat(idProfil: string): Promise<RiwayatAnggaran[]> {
    const baris = await this.driver.ambilBanyak<{
      nama: string;
      periode: PeriodeAnggaran;
      id_kategori: string | null;
      batas_nominal: string;
      apakah_anggaran_usaha: number;
      bulan: number;
      tahun: number;
    }>(
      'SELECT nama, periode, id_kategori, batas_nominal, apakah_anggaran_usaha, bulan, tahun FROM anggaran WHERE id_profil = ? ORDER BY tahun DESC, bulan DESC LIMIT 24;',
      [idProfil],
    );

    const hasil: RiwayatAnggaran[] = [];
    for (const b of baris) {
      const rentang = ambilRentangBulan(b.bulan, b.tahun);
      const terpakaiStr = await this.hitungTerpakai(
        idProfil,
        b.periode,
        b.id_kategori,
        b.apakah_anggaran_usaha === 1,
        rentang.mulai,
        rentang.selesai,
      );
      const batas = NilaiUang.dariString(b.batas_nominal);
      const terpakai = NilaiUang.dariString(terpakaiStr);
      const evaluasi = evaluasiStatusAnggaran(batas, terpakai);
      hasil.push({
        periodeLabel: `${namaBulanIndonesia(b.bulan, true)} ${b.tahun}`,
        namaAnggaran: b.nama,
        batasNominal: batas,
        terpakaiNominal: terpakai,
        persentase: evaluasi.persentase,
        status: evaluasi.status,
      });
    }
    return hasil;
  }

  async simpan(anggaran: Anggaran): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO anggaran (
        id, id_profil, nama, periode, id_kategori, batas_nominal, apakah_anggaran_usaha,
        bulan, tahun, minggu_ke, aktif, dibuat_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        anggaran.id,
        anggaran.idProfil,
        anggaran.nama,
        anggaran.periode,
        anggaran.idKategori,
        anggaran.batasNominal.keStringDesimal(),
        anggaran.apakahAnggaranUsaha ? 1 : 0,
        anggaran.bulan,
        anggaran.tahun,
        anggaran.mingguKe,
        anggaran.aktif ? 1 : 0,
        anggaran.dibuatPada,
      ],
    );
  }

  async perbarui(anggaran: Anggaran): Promise<void> {
    await this.driver.jalankanEksekusi(
      `UPDATE anggaran SET nama = ?, periode = ?, id_kategori = ?, batas_nominal = ?, apakah_anggaran_usaha = ?
       WHERE id = ?;`,
      [
        anggaran.nama,
        anggaran.periode,
        anggaran.idKategori,
        anggaran.batasNominal.keStringDesimal(),
        anggaran.apakahAnggaranUsaha ? 1 : 0,
        anggaran.id,
      ],
    );
  }

  async hapus(idAnggaran: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM anggaran WHERE id = ?;', [idAnggaran]);
  }
}

export class RepositoriUtangPiutangSqlite implements IRepositoriUtangPiutang {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilSemua(idProfil: string): Promise<UtangPiutang[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      jenis: JenisUtangPiutang;
      nama_pihak: string;
      nominal_total: string;
      sisa_kewajiban: string;
      tanggal_transaksi: string;
      tanggal_jatuh_tempo: string;
      deskripsi: string;
      status: StatusUtangPiutang;
      id_dompet_terkait: string;
      dibuat_pada: string;
    }>(
      'SELECT * FROM utang_piutang WHERE id_profil = ? ORDER BY status ASC, tanggal_jatuh_tempo ASC;',
      [idProfil],
    );
    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      jenis: b.jenis,
      namaPihak: b.nama_pihak,
      nominalTotal: NilaiUang.dariString(b.nominal_total),
      sisaKewajiban: NilaiUang.dariString(b.sisa_kewajiban),
      tanggalTransaksi: b.tanggal_transaksi,
      tanggalJatuhTempo: b.tanggal_jatuh_tempo,
      deskripsi: b.deskripsi,
      status: b.status,
      idDompetTerkait: b.id_dompet_terkait,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async ambilCicilan(idUtangPiutang: string): Promise<CicilanUtangPiutang[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_utang_piutang: string;
      id_transaksi: string;
      id_dompet: string;
      nominal: string;
      tanggal: string;
      catatan: string;
      dibuat_pada: string;
    }>(
      'SELECT * FROM cicilan_utang_piutang WHERE id_utang_piutang = ? ORDER BY tanggal DESC, dibuat_pada DESC;',
      [idUtangPiutang],
    );
    return baris.map((b) => ({
      id: b.id,
      idUtangPiutang: b.id_utang_piutang,
      idTransaksi: b.id_transaksi,
      idDompet: b.id_dompet,
      nominal: NilaiUang.dariString(b.nominal),
      tanggal: b.tanggal,
      catatan: b.catatan,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async simpan(entitas: UtangPiutang): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO utang_piutang (
        id, id_profil, jenis, nama_pihak, nominal_total, sisa_kewajiban, tanggal_transaksi,
        tanggal_jatuh_tempo, deskripsi, status, id_dompet_terkait, dibuat_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        entitas.id,
        entitas.idProfil,
        entitas.jenis,
        entitas.namaPihak,
        entitas.nominalTotal.keStringDesimal(),
        entitas.sisaKewajiban.keStringDesimal(),
        entitas.tanggalTransaksi,
        entitas.tanggalJatuhTempo,
        entitas.deskripsi,
        entitas.status,
        entitas.idDompetTerkait,
        entitas.dibuatPada,
      ],
    );
  }

  async catatPembayaranAtomik(params: {
    utangPiutang: UtangPiutang;
    cicilan: CicilanUtangPiutang;
    transaksiTerkait: Transaksi;
  }): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      await insertTransaksi(this.driver, params.transaksiTerkait);
      await terapkanEfekSaldoTransaksi(this.driver, params.transaksiTerkait, 1);

      await this.driver.jalankanEksekusi(
        'UPDATE utang_piutang SET sisa_kewajiban = ?, status = ? WHERE id = ?;',
        [
          params.utangPiutang.sisaKewajiban.keStringDesimal(),
          params.utangPiutang.status,
          params.utangPiutang.id,
        ],
      );

      await this.driver.jalankanEksekusi(
        `INSERT INTO cicilan_utang_piutang (
          id, id_utang_piutang, id_transaksi, id_dompet, nominal, tanggal, catatan, dibuat_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          params.cicilan.id,
          params.cicilan.idUtangPiutang,
          params.cicilan.idTransaksi,
          params.cicilan.idDompet,
          params.cicilan.nominal.keStringDesimal(),
          params.cicilan.tanggal,
          params.cicilan.catatan,
          params.cicilan.dibuatPada,
        ],
      );
    });
  }

  async hapus(idUtangPiutang: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM utang_piutang WHERE id = ?;', [idUtangPiutang]);
  }
}

export class RepositoriUmkmSqlite implements IRepositoriUmkm {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilSemuaProduk(idProfil: string): Promise<ProdukUmkm[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      kode_sku: string;
      nama: string;
      satuan: string;
      harga_beli: string;
      harga_jual: string;
      kuantitas_stok: number;
      stok_minimum: number;
      aktif: number;
      dibuat_pada: string;
    }>('SELECT * FROM produk_umkm WHERE id_profil = ? AND aktif = 1 ORDER BY nama ASC;', [idProfil]);

    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      kodeSku: b.kode_sku,
      nama: b.nama,
      satuan: b.satuan,
      hargaBeli: NilaiUang.dariString(b.harga_beli),
      hargaJual: NilaiUang.dariString(b.harga_jual),
      kuantitasStok: b.kuantitas_stok,
      stokMinimum: b.stok_minimum,
      aktif: b.aktif === 1,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async ambilProdukBerdasarkanId(idProduk: string): Promise<ProdukUmkm | null> {
    const b = await this.driver.ambilSatu<{
      id: string;
      id_profil: string;
      kode_sku: string;
      nama: string;
      satuan: string;
      harga_beli: string;
      harga_jual: string;
      kuantitas_stok: number;
      stok_minimum: number;
      aktif: number;
      dibuat_pada: string;
    }>('SELECT * FROM produk_umkm WHERE id = ?;', [idProduk]);
    if (!b) {
      return null;
    }
    return {
      id: b.id,
      idProfil: b.id_profil,
      kodeSku: b.kode_sku,
      nama: b.nama,
      satuan: b.satuan,
      hargaBeli: NilaiUang.dariString(b.harga_beli),
      hargaJual: NilaiUang.dariString(b.harga_jual),
      kuantitasStok: b.kuantitas_stok,
      stokMinimum: b.stok_minimum,
      aktif: b.aktif === 1,
      dibuatPada: b.dibuat_pada,
    };
  }

  async simpanProduk(produk: ProdukUmkm): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO produk_umkm (
        id, id_profil, kode_sku, nama, satuan, harga_beli, harga_jual,
        kuantitas_stok, stok_minimum, aktif, dibuat_pada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        produk.id,
        produk.idProfil,
        produk.kodeSku,
        produk.nama,
        produk.satuan,
        produk.hargaBeli.keStringDesimal(),
        produk.hargaJual.keStringDesimal(),
        produk.kuantitasStok,
        produk.stokMinimum,
        produk.aktif ? 1 : 0,
        produk.dibuatPada,
      ],
    );
  }

  async perbaruiProduk(produk: ProdukUmkm): Promise<void> {
    await this.driver.jalankanEksekusi(
      `UPDATE produk_umkm SET kode_sku = ?, nama = ?, satuan = ?, harga_beli = ?,
       harga_jual = ?, kuantitas_stok = ?, stok_minimum = ? WHERE id = ?;`,
      [
        produk.kodeSku,
        produk.nama,
        produk.satuan,
        produk.hargaBeli.keStringDesimal(),
        produk.hargaJual.keStringDesimal(),
        produk.kuantitasStok,
        produk.stokMinimum,
        produk.id,
      ],
    );
  }

  async hapusProduk(idProduk: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM produk_umkm WHERE id = ?;', [idProduk]);
  }

  async ambilRiwayatPenjualan(
    idProfil: string,
    tanggalMulai?: string,
    tanggalSelesai?: string,
  ): Promise<PenjualanUmkm[]> {
    const syarat = ['id_profil = ?'];
    const params: NilaiBindSql[] = [idProfil];
    if (tanggalMulai) {
      syarat.push('tanggal >= ?');
      params.push(tanggalMulai);
    }
    if (tanggalSelesai) {
      syarat.push('tanggal <= ?');
      params.push(tanggalSelesai);
    }

    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      id_transaksi: string;
      id_produk: string | null;
      nama_produk_tersimpan: string;
      kuantitas: number;
      harga_jual_satuan: string;
      harga_beli_satuan: string;
      total_omzet: string;
      total_hpp: string;
      laba_kotor: string;
      tanggal: string;
      catatan: string;
      dibuat_pada: string;
    }>(`SELECT * FROM penjualan_umkm WHERE ${syarat.join(' AND ')} ORDER BY tanggal DESC, dibuat_pada DESC;`, params);

    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      idTransaksi: b.id_transaksi,
      idProduk: b.id_produk,
      namaProdukTersimpan: b.nama_produk_tersimpan,
      kuantitas: b.kuantitas,
      hargaJualSatuan: NilaiUang.dariString(b.harga_jual_satuan),
      hargaBeliSatuan: NilaiUang.dariString(b.harga_beli_satuan),
      totalOmzet: NilaiUang.dariString(b.total_omzet),
      totalHpp: NilaiUang.dariString(b.total_hpp),
      labaKotor: NilaiUang.dariString(b.laba_kotor),
      tanggal: b.tanggal,
      catatan: b.catatan,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async ambilRiwayatPembelian(
    idProfil: string,
    tanggalMulai?: string,
    tanggalSelesai?: string,
  ): Promise<PembelianUmkm[]> {
    const syarat = ['id_profil = ?'];
    const params: NilaiBindSql[] = [idProfil];
    if (tanggalMulai) {
      syarat.push('tanggal >= ?');
      params.push(tanggalMulai);
    }
    if (tanggalSelesai) {
      syarat.push('tanggal <= ?');
      params.push(tanggalSelesai);
    }

    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      id_transaksi: string;
      id_produk: string | null;
      nama_produk_tersimpan: string;
      pemasok: string;
      kuantitas: number;
      harga_beli_satuan: string;
      total_pembelian: string;
      tanggal: string;
      catatan: string;
      dibuat_pada: string;
    }>(`SELECT * FROM pembelian_umkm WHERE ${syarat.join(' AND ')} ORDER BY tanggal DESC, dibuat_pada DESC;`, params);

    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      idTransaksi: b.id_transaksi,
      idProduk: b.id_produk,
      namaProdukTersimpan: b.nama_produk_tersimpan,
      pemasok: b.pemasok,
      kuantitas: b.kuantitas,
      hargaBeliSatuan: NilaiUang.dariString(b.harga_beli_satuan),
      totalPembelian: NilaiUang.dariString(b.total_pembelian),
      tanggal: b.tanggal,
      catatan: b.catatan,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async catatPenjualanAtomik(penjualan: PenjualanUmkm, transaksi: Transaksi): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      if (penjualan.idProduk) {
        await this.driver.jalankanEksekusi(
          'UPDATE produk_umkm SET kuantitas_stok = kuantitas_stok - ? WHERE id = ?;',
          [penjualan.kuantitas, penjualan.idProduk],
        );
      }
      await insertTransaksi(this.driver, transaksi);
      await terapkanEfekSaldoTransaksi(this.driver, transaksi, 1);
      await this.driver.jalankanEksekusi(
        `INSERT INTO penjualan_umkm (
          id, id_profil, id_transaksi, id_produk, nama_produk_tersimpan, kuantitas,
          harga_jual_satuan, harga_beli_satuan, total_omzet, total_hpp, laba_kotor,
          tanggal, catatan, dibuat_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          penjualan.id,
          penjualan.idProfil,
          penjualan.idTransaksi,
          penjualan.idProduk,
          penjualan.namaProdukTersimpan,
          penjualan.kuantitas,
          penjualan.hargaJualSatuan.keStringDesimal(),
          penjualan.hargaBeliSatuan.keStringDesimal(),
          penjualan.totalOmzet.keStringDesimal(),
          penjualan.totalHpp.keStringDesimal(),
          penjualan.labaKotor.keStringDesimal(),
          penjualan.tanggal,
          penjualan.catatan,
          penjualan.dibuatPada,
        ],
      );
    });
  }

  async catatPembelianAtomik(
    pembelian: PembelianUmkm,
    transaksi: Transaksi,
    produkDiperbarui?: ProdukUmkm,
  ): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      if (produkDiperbarui) {
        await this.perbaruiProduk(produkDiperbarui);
      }
      await insertTransaksi(this.driver, transaksi);
      await terapkanEfekSaldoTransaksi(this.driver, transaksi, 1);
      await this.driver.jalankanEksekusi(
        `INSERT INTO pembelian_umkm (
          id, id_profil, id_transaksi, id_produk, nama_produk_tersimpan, pemasok,
          kuantitas, harga_beli_satuan, total_pembelian, tanggal, catatan, dibuat_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          pembelian.id,
          pembelian.idProfil,
          pembelian.idTransaksi,
          pembelian.idProduk,
          pembelian.namaProdukTersimpan,
          pembelian.pemasok,
          pembelian.kuantitas,
          pembelian.hargaBeliSatuan.keStringDesimal(),
          pembelian.totalPembelian.keStringDesimal(),
          pembelian.tanggal,
          pembelian.catatan,
          pembelian.dibuatPada,
        ],
      );
    });
  }
}

export class RepositoriFiturTambahanSqlite implements IRepositoriFiturTambahan {
  constructor(private readonly driver: IDriverSqlite) {}

  async ambilTargetTabungan(idProfil: string): Promise<TargetTabungan[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      nama: string;
      nominal_target: string;
      nominal_terkumpul: string;
      tanggal_target: string;
      id_dompet: string | null;
      selesai: number;
      dibuat_pada: string;
    }>('SELECT * FROM target_tabungan WHERE id_profil = ? ORDER BY selesai ASC, tanggal_target ASC;', [
      idProfil,
    ]);
    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      nama: b.nama,
      nominalTarget: NilaiUang.dariString(b.nominal_target),
      nominalTerkumpul: NilaiUang.dariString(b.nominal_terkumpul),
      tanggalTarget: b.tanggal_target,
      idDompet: b.id_dompet,
      selesai: b.selesai === 1,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async simpanTargetTabungan(target: TargetTabungan): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO target_tabungan (id, id_profil, nama, nominal_target, nominal_terkumpul, tanggal_target, id_dompet, selesai, dibuat_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        target.id,
        target.idProfil,
        target.nama,
        target.nominalTarget.keStringDesimal(),
        target.nominalTerkumpul.keStringDesimal(),
        target.tanggalTarget,
        target.idDompet,
        target.selesai ? 1 : 0,
        target.dibuatPada,
      ],
    );
  }

  async perbaruiTargetTabungan(target: TargetTabungan): Promise<void> {
    await this.driver.jalankanEksekusi(
      'UPDATE target_tabungan SET nominal_terkumpul = ?, selesai = ? WHERE id = ?;',
      [target.nominalTerkumpul.keStringDesimal(), target.selesai ? 1 : 0, target.id],
    );
  }

  async hapusTargetTabungan(id: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM target_tabungan WHERE id = ?;', [id]);
  }

  async ambilAset(idProfil: string): Promise<AsetPengguna[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      nama: string;
      kategori: KategoriAset;
      nilai_estimasi: string;
      tanggal_perolehan: string;
      catatan: string;
      dibuat_pada: string;
    }>('SELECT * FROM aset_pengguna WHERE id_profil = ? ORDER BY dibuat_pada DESC;', [idProfil]);
    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      nama: b.nama,
      kategori: b.kategori,
      nilaiEstimasi: NilaiUang.dariString(b.nilai_estimasi),
      tanggalPerolehan: b.tanggal_perolehan,
      catatan: b.catatan,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async simpanAset(aset: AsetPengguna): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO aset_pengguna (id, id_profil, nama, kategori, nilai_estimasi, tanggal_perolehan, catatan, dibuat_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        aset.id,
        aset.idProfil,
        aset.nama,
        aset.kategori,
        aset.nilaiEstimasi.keStringDesimal(),
        aset.tanggalPerolehan,
        aset.catatan,
        aset.dibuatPada,
      ],
    );
  }

  async hapusAset(id: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM aset_pengguna WHERE id = ?;', [id]);
  }

  async ambilTransaksiBerulang(idProfil: string): Promise<TransaksiBerulang[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      judul: string;
      jenis: 'pemasukan' | 'pengeluaran';
      nominal: string;
      id_kategori: string | null;
      id_dompet: string;
      frekuensi: FrekuensiBerulang;
      tanggal_berikutnya: string;
      aktif: number;
      dibuat_pada: string;
    }>('SELECT * FROM transaksi_berulang WHERE id_profil = ? ORDER BY tanggal_berikutnya ASC;', [
      idProfil,
    ]);
    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      judul: b.judul,
      jenis: b.jenis,
      nominal: NilaiUang.dariString(b.nominal),
      idKategori: b.id_kategori,
      idDompet: b.id_dompet,
      frekuensi: b.frekuensi,
      tanggalBerikutnya: b.tanggal_berikutnya,
      aktif: b.aktif === 1,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async simpanTransaksiBerulang(item: TransaksiBerulang): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO transaksi_berulang (id, id_profil, judul, jenis, nominal, id_kategori, id_dompet, frekuensi, tanggal_berikutnya, aktif, dibuat_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        item.id,
        item.idProfil,
        item.judul,
        item.jenis,
        item.nominal.keStringDesimal(),
        item.idKategori,
        item.idDompet,
        item.frekuensi,
        item.tanggalBerikutnya,
        item.aktif ? 1 : 0,
        item.dibuatPada,
      ],
    );
  }

  async perbaruiTransaksiBerulang(item: TransaksiBerulang): Promise<void> {
    await this.driver.jalankanEksekusi(
      'UPDATE transaksi_berulang SET tanggal_berikutnya = ?, aktif = ? WHERE id = ?;',
      [item.tanggalBerikutnya, item.aktif ? 1 : 0, item.id],
    );
  }

  async hapusTransaksiBerulang(id: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM transaksi_berulang WHERE id = ?;', [id]);
  }

  async ambilCatatan(idProfil: string): Promise<CatatanKeuangan[]> {
    const baris = await this.driver.ambilBanyak<{
      id: string;
      id_profil: string;
      judul: string;
      isi: string;
      tanggal: string;
      nominal_referensi: string | null;
      dibuat_pada: string;
    }>('SELECT * FROM catatan_keuangan WHERE id_profil = ? ORDER BY tanggal DESC, dibuat_pada DESC;', [
      idProfil,
    ]);
    return baris.map((b) => ({
      id: b.id,
      idProfil: b.id_profil,
      judul: b.judul,
      isi: b.isi,
      tanggal: b.tanggal,
      nominalReferensi: b.nominal_referensi ? NilaiUang.dariString(b.nominal_referensi) : null,
      dibuatPada: b.dibuat_pada,
    }));
  }

  async simpanCatatan(catatan: CatatanKeuangan): Promise<void> {
    await this.driver.jalankanEksekusi(
      `INSERT INTO catatan_keuangan (id, id_profil, judul, isi, tanggal, nominal_referensi, dibuat_pada)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        catatan.id,
        catatan.idProfil,
        catatan.judul,
        catatan.isi,
        catatan.tanggal,
        catatan.nominalReferensi ? catatan.nominalReferensi.keStringDesimal() : null,
        catatan.dibuatPada,
      ],
    );
  }

  async hapusCatatan(id: string): Promise<void> {
    await this.driver.jalankanEksekusi('DELETE FROM catatan_keuangan WHERE id = ?;', [id]);
  }
}

const URUTAN_TABEL_BACKUP = [
  'profil_pengguna',
  'dompet',
  'kategori',
  'transaksi',
  'anggaran',
  'utang_piutang',
  'cicilan_utang_piutang',
  'produk_umkm',
  'penjualan_umkm',
  'pembelian_umkm',
  'target_tabungan',
  'aset_pengguna',
  'transaksi_berulang',
  'catatan_keuangan',
] as const;

export class RepositoriBackupSqlite implements IRepositoriBackup {
  constructor(private readonly driver: IDriverSqlite) {}

  async eksporSemuaData(): Promise<Record<string, unknown>> {
    const hasil: Record<string, unknown> = {};
    for (const tabel of URUTAN_TABEL_BACKUP) {
      hasil[tabel] = await this.driver.ambilBanyak<Record<string, NilaiBindSql>>(
        `SELECT * FROM ${tabel};`,
      );
    }
    return hasil;
  }

  async pulihkanSemuaDataAtomik(payload: Record<string, unknown>): Promise<void> {
    await this.driver.jalankanDalamTransaksi(async () => {
      // Hapus berurutan dari tabel anak ke induk agar memenuhi batasan foreign key
      for (let i = URUTAN_TABEL_BACKUP.length - 1; i >= 0; i--) {
        const tabel = URUTAN_TABEL_BACKUP[i];
        await this.driver.jalankanEksekusi(`DELETE FROM ${tabel};`);
      }

      for (const tabel of URUTAN_TABEL_BACKUP) {
        const barisDaftar = payload[tabel] as Record<string, NilaiBindSql>[];
        if (!Array.isArray(barisDaftar) || barisDaftar.length === 0) {
          continue;
        }
        for (const baris of barisDaftar) {
          const kolom = Object.keys(baris);
          const tandaTanya = kolom.map(() => '?').join(', ');
          const nilai = kolom.map((k) => baris[k] ?? null);
          await this.driver.jalankanEksekusi(
            `INSERT INTO ${tabel} (${kolom.join(', ')}) VALUES (${tandaTanya});`,
            nilai,
          );
        }
      }
    });
  }
}
