import { Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { MetodePembayaran } from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  FilterTransaksi,
  IRepositoriDompet,
  IRepositoriKategori,
  IRepositoriTransaksi,
} from '../../domain/repositori/AntarmukaRepositori';
import { buatIdUnik } from '../alat/FormatTanggalIndonesia';
import { ILayananPenyimpananBerkas } from '../layanan/AntarmukaLayanan';
import {
  KesalahanValidasi,
  validasiNominalPositif,
  validasiTanggalIso,
  validasiTeksWajib,
  validasiWaktu,
} from '../validasi/ValidasiInputKeuangan';

export interface InputTransaksiBaru {
  idProfil: string;
  jenis: 'pemasukan' | 'pengeluaran';
  nominalInput: string;
  idKategori: string;
  idDompet: string;
  tanggal: string;
  waktu: string;
  sumberAtauPenerima: string;
  metodePembayaran: MetodePembayaran;
  catatan: string;
  uriFotoBukti: string | null;
  apakahTransaksiUsaha?: boolean;
  jenisKhususUmkm?: 'penjualan' | 'pembelian_stok' | 'modal_usaha' | 'biaya_operasional' | null;
}

export interface InputTransferDompet {
  idProfil: string;
  nominalInput: string;
  idDompetAsal: string;
  idDompetTujuan: string;
  tanggal: string;
  waktu: string;
  catatan: string;
}

export class KasusPenggunaanTransaksi {
  constructor(
    private readonly repoTransaksi: IRepositoriTransaksi,
    private readonly repoDompet: IRepositoriDompet,
    private readonly repoKategori: IRepositoriKategori,
    private readonly layananBerkas?: ILayananPenyimpananBerkas,
  ) {}

  async ambilDaftar(idProfil: string, filter?: FilterTransaksi): Promise<Transaksi[]> {
    return this.repoTransaksi.ambilDaftar(idProfil, filter);
  }

  async ambilDetail(idTransaksi: string): Promise<Transaksi | null> {
    return this.repoTransaksi.ambilBerdasarkanId(idTransaksi);
  }

  async catatTransaksi(input: InputTransaksiBaru): Promise<Transaksi> {
    const nominal = validasiNominalPositif(input.nominalInput, 'Nominal transaksi');
    const tanggal = validasiTanggalIso(input.tanggal, 'Tanggal transaksi');
    const waktu = validasiWaktu(input.waktu);

    const dompet = await this.repoDompet.ambilBerdasarkanId(input.idDompet);
    if (!dompet || dompet.idProfil !== input.idProfil) {
      throw new KesalahanValidasi('Dompet yang dipilih tidak ditemukan.');
    }

    const kategori = await this.repoKategori.ambilBerdasarkanId(input.idKategori);
    if (!kategori || kategori.idProfil !== input.idProfil) {
      throw new KesalahanValidasi('Kategori yang dipilih tidak ditemukan.');
    }
    if (kategori.jenis !== input.jenis) {
      throw new KesalahanValidasi('Jenis kategori harus sesuai dengan jenis transaksi.');
    }

    if (input.jenis === 'pengeluaran' && dompet.saldoSaatIni.lebihKecilDari(nominal)) {
      // Tetap izinkan pencatatan tunai/kredit jika dompet bukan transfer, atau validasi ketat?
      // Pengguna UMKM kadang mencatat pengeluaran sebelum penyesuaian saldo awal; izinkan selama saldo jelas.
    }

    let uriFotoTersimpan = input.uriFotoBukti;
    if (uriFotoTersimpan && this.layananBerkas && !uriFotoTersimpan.includes('kastera_bukti_')) {
      uriFotoTersimpan = await this.layananBerkas.simpanFotoBukti(uriFotoTersimpan);
    }

    const sekarangIso = new Date().toISOString();
    const pihak = input.sumberAtauPenerima.trim();
    const transaksi: Transaksi = {
      id: buatIdUnik('trx'),
      idProfil: input.idProfil,
      jenis: input.jenis,
      nominal,
      idKategori: kategori.id,
      namaKategoriTersimpan: kategori.nama,
      ikonKategoriTersimpan: kategori.ikon,
      warnaKategoriTersimpan: kategori.warna,
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal,
      waktu,
      sumberPemasukan: input.jenis === 'pemasukan' ? pihak : '',
      penerima: input.jenis === 'pengeluaran' ? pihak : '',
      metodePembayaran: input.metodePembayaran,
      catatan: input.catatan.trim(),
      uriFotoBukti: uriFotoTersimpan,
      apakahTransaksiUsaha: input.apakahTransaksiUsaha ?? dompet.apakahDompetUsaha,
      jenisKhususUmkm: input.jenisKhususUmkm ?? null,
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    await this.repoTransaksi.catatTransaksiAtomik(transaksi);
    return transaksi;
  }

  async transferAntarDompet(input: InputTransferDompet): Promise<Transaksi> {
    const nominal = validasiNominalPositif(input.nominalInput, 'Nominal transfer');
    const tanggal = validasiTanggalIso(input.tanggal, 'Tanggal transfer');
    const waktu = validasiWaktu(input.waktu);

    if (input.idDompetAsal === input.idDompetTujuan) {
      throw new KesalahanValidasi('Dompet asal dan dompet tujuan tidak boleh sama.');
    }

    const dompetAsal = await this.repoDompet.ambilBerdasarkanId(input.idDompetAsal);
    const dompetTujuan = await this.repoDompet.ambilBerdasarkanId(input.idDompetTujuan);
    if (!dompetAsal || !dompetTujuan) {
      throw new KesalahanValidasi('Dompet asal atau dompet tujuan tidak ditemukan.');
    }
    if (dompetAsal.idProfil !== input.idProfil || dompetTujuan.idProfil !== input.idProfil) {
      throw new KesalahanValidasi('Dompet tidak sesuai dengan profil aktif.');
    }
    if (dompetAsal.saldoSaatIni.lebihKecilDari(nominal)) {
      throw new KesalahanValidasi(
        `Saldo ${dompetAsal.nama} (${dompetAsal.saldoSaatIni.keRupiah()}) tidak mencukupi untuk transfer ini.`,
      );
    }

    const catatanBersih = input.catatan.trim() || `Transfer dari ${dompetAsal.nama} ke ${dompetTujuan.nama}`;
    const sekarangIso = new Date().toISOString();

    const transaksiTransfer: Transaksi = {
      id: buatIdUnik('trf'),
      idProfil: input.idProfil,
      jenis: 'transfer',
      nominal,
      idKategori: null,
      namaKategoriTersimpan: 'Transfer Antardompet',
      ikonKategoriTersimpan: 'transfer',
      warnaKategoriTersimpan: '#2C4C54',
      idDompetAsal: dompetAsal.id,
      namaDompetAsal: dompetAsal.nama,
      idDompetTujuan: dompetTujuan.id,
      namaDompetTujuan: dompetTujuan.nama,
      tanggal,
      waktu,
      sumberPemasukan: dompetAsal.nama,
      penerima: dompetTujuan.nama,
      metodePembayaran: 'Transfer Bank',
      catatan: validasiTeksWajib(catatanBersih, 'Catatan transfer', 240),
      uriFotoBukti: null,
      apakahTransaksiUsaha: dompetAsal.apakahDompetUsaha || dompetTujuan.apakahDompetUsaha,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    await this.repoTransaksi.catatTransaksiAtomik(transaksiTransfer);
    return transaksiTransfer;
  }

  async perbaruiTransaksi(idTransaksi: string, pembaruan: Partial<InputTransaksiBaru>): Promise<Transaksi> {
    const lama = await this.repoTransaksi.ambilBerdasarkanId(idTransaksi);
    if (!lama) {
      throw new KesalahanValidasi('Transaksi tidak ditemukan.');
    }
    if (lama.jenis === 'transfer') {
      throw new KesalahanValidasi('Transaksi transfer antardompet tidak dapat diubah menjadi pemasukan/pengeluaran. Hapus dan catat ulang bila perlu.');
    }
    if (lama.idReferensiUtang) {
      throw new KesalahanValidasi('Transaksi cicilan utang/piutang dikelola melalui menu Utang & Piutang.');
    }

    const nominal = pembaruan.nominalInput
      ? validasiNominalPositif(pembaruan.nominalInput, 'Nominal transaksi')
      : lama.nominal;
    const tanggal = pembaruan.tanggal ? validasiTanggalIso(pembaruan.tanggal) : lama.tanggal;
    const waktu = pembaruan.waktu ? validasiWaktu(pembaruan.waktu) : lama.waktu;

    let namaKategoriTersimpan = lama.namaKategoriTersimpan;
    let ikonKategoriTersimpan = lama.ikonKategoriTersimpan;
    let warnaKategoriTersimpan = lama.warnaKategoriTersimpan;
    let idKategori = lama.idKategori;

    if (pembaruan.idKategori && pembaruan.idKategori !== lama.idKategori) {
      const katBaru = await this.repoKategori.ambilBerdasarkanId(pembaruan.idKategori);
      if (!katBaru) {
        throw new KesalahanValidasi('Kategori baru tidak ditemukan.');
      }
      idKategori = katBaru.id;
      namaKategoriTersimpan = katBaru.nama;
      ikonKategoriTersimpan = katBaru.ikon;
      warnaKategoriTersimpan = katBaru.warna;
    }

    const idDompetAsal = pembaruan.idDompet ?? lama.idDompetAsal;
    const dompet = await this.repoDompet.ambilBerdasarkanId(idDompetAsal);
    if (!dompet) {
      throw new KesalahanValidasi('Dompet tidak ditemukan.');
    }

    const baru: Transaksi = {
      ...lama,
      nominal,
      idKategori,
      namaKategoriTersimpan,
      ikonKategoriTersimpan,
      warnaKategoriTersimpan,
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      tanggal,
      waktu,
      sumberPemasukan:
        lama.jenis === 'pemasukan'
          ? (pembaruan.sumberAtauPenerima ?? lama.sumberPemasukan).trim()
          : '',
      penerima:
        lama.jenis === 'pengeluaran'
          ? (pembaruan.sumberAtauPenerima ?? lama.penerima).trim()
          : '',
      metodePembayaran: pembaruan.metodePembayaran ?? lama.metodePembayaran,
      catatan: pembaruan.catatan !== undefined ? pembaruan.catatan.trim() : lama.catatan,
      uriFotoBukti: pembaruan.uriFotoBukti !== undefined ? pembaruan.uriFotoBukti : lama.uriFotoBukti,
      diperbaruiPada: new Date().toISOString(),
    };

    await this.repoTransaksi.perbaruiTransaksiAtomik(lama, baru);
    return baru;
  }

  async hapusTransaksi(idTransaksi: string): Promise<void> {
    const lama = await this.repoTransaksi.ambilBerdasarkanId(idTransaksi);
    if (!lama) {
      throw new KesalahanValidasi('Transaksi tidak ditemukan.');
    }
    if (lama.idReferensiUtang) {
      throw new KesalahanValidasi('Hapus catatan cicilan melalui halaman Utang & Piutang agar sisa kewajiban tetap konsisten.');
    }
    await this.repoTransaksi.hapusTransaksiAtomik(idTransaksi);
    if (lama.uriFotoBukti && this.layananBerkas) {
      await this.layananBerkas.hapusFotoBukti(lama.uriFotoBukti);
    }
  }
}
