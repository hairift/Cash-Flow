import {
  AsetPengguna,
  CatatanKeuangan,
  TargetTabungan,
  Transaksi,
  TransaksiBerulang,
} from '../../domain/entitas/EntitasKeuangan';
import { FrekuensiBerulang, KategoriAset } from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  IRepositoriDompet,
  IRepositoriFiturTambahan,
  IRepositoriKategori,
  IRepositoriTransaksi,
} from '../../domain/repositori/AntarmukaRepositori';
import {
  ambilTanggalHariIni,
  ambilWaktuSekarang,
  buatIdUnik,
  tambahBulanKeTanggal,
  tambahHariKeTanggal,
} from '../alat/FormatTanggalIndonesia';
import {
  KesalahanValidasi,
  validasiNominalNonNegatif,
  validasiNominalPositif,
  validasiTanggalIso,
  validasiTeksWajib,
} from '../validasi/ValidasiInputKeuangan';

export class KasusPenggunaanFiturTambahan {
  constructor(
    private readonly repoTambahan: IRepositoriFiturTambahan,
    private readonly repoDompet: IRepositoriDompet,
    private readonly repoKategori: IRepositoriKategori,
    private readonly repoTransaksi: IRepositoriTransaksi,
  ) {}

  async ambilSemuaFiturTambahan(idProfil: string) {
    const [targetTabungan, daftarAset, transaksiBerulang, catatanKeuangan] = await Promise.all([
      this.repoTambahan.ambilTargetTabungan(idProfil),
      this.repoTambahan.ambilAset(idProfil),
      this.repoTambahan.ambilTransaksiBerulang(idProfil),
      this.repoTambahan.ambilCatatan(idProfil),
    ]);
    return { targetTabungan, daftarAset, transaksiBerulang, catatanKeuangan };
  }

  async buatTargetTabungan(params: {
    idProfil: string;
    nama: string;
    nominalTargetInput: string;
    tanggalTarget: string;
    idDompet: string | null;
  }): Promise<TargetTabungan> {
    const target: TargetTabungan = {
      id: buatIdUnik('trg'),
      idProfil: params.idProfil,
      nama: validasiTeksWajib(params.nama, 'Nama target tabungan', 80),
      nominalTarget: validasiNominalPositif(params.nominalTargetInput, 'Nominal target'),
      nominalTerkumpul: NilaiUang.nol(),
      tanggalTarget: validasiTanggalIso(params.tanggalTarget, 'Tanggal target'),
      idDompet: params.idDompet,
      selesai: false,
      dibuatPada: new Date().toISOString(),
    };
    await this.repoTambahan.simpanTargetTabungan(target);
    return target;
  }

  async tambahSetoranTargetTabungan(
    target: TargetTabungan,
    nominalInput: string,
    idDompetSumber?: string,
  ): Promise<TargetTabungan> {
    const setoran = validasiNominalPositif(nominalInput, 'Nominal setoran tabungan');

    if (idDompetSumber && target.idDompet && idDompetSumber !== target.idDompet) {
      const asal = await this.repoDompet.ambilBerdasarkanId(idDompetSumber);
      const tujuan = await this.repoDompet.ambilBerdasarkanId(target.idDompet);
      if (!asal || !tujuan) {
        throw new KesalahanValidasi('Dompet asal atau tujuan tabungan tidak ditemukan.');
      }
      if (asal.saldoSaatIni.lebihKecilDari(setoran)) {
        throw new KesalahanValidasi(`Saldo ${asal.nama} tidak cukup untuk dialokasikan ke target tabungan.`);
      }
      const sekarangIso = new Date().toISOString();
      const txTransfer: Transaksi = {
        id: buatIdUnik('trf'),
        idProfil: target.idProfil,
        jenis: 'transfer',
        nominal: setoran,
        idKategori: null,
        namaKategoriTersimpan: 'Alokasi Target Tabungan',
        ikonKategoriTersimpan: 'tabungan',
        warnaKategoriTersimpan: '#145340',
        idDompetAsal: asal.id,
        namaDompetAsal: asal.nama,
        idDompetTujuan: tujuan.id,
        namaDompetTujuan: tujuan.nama,
        tanggal: ambilTanggalHariIni(),
        waktu: ambilWaktuSekarang(),
        sumberPemasukan: asal.nama,
        penerima: tujuan.nama,
        metodePembayaran: 'Transfer Bank',
        catatan: `Setoran target tabungan: ${target.nama}`,
        uriFotoBukti: null,
        apakahTransaksiUsaha: false,
        jenisKhususUmkm: null,
        idReferensiUtang: null,
        dibuatPada: sekarangIso,
        diperbaruiPada: sekarangIso,
      };
      await this.repoTransaksi.catatTransaksiAtomik(txTransfer);
    }

    const terkumpulBaru = target.nominalTerkumpul.tambah(setoran);
    const diperbarui: TargetTabungan = {
      ...target,
      nominalTerkumpul: terkumpulBaru,
      selesai: terkumpulBaru.lebihBesarAtauSama(target.nominalTarget),
    };
    await this.repoTambahan.perbaruiTargetTabungan(diperbarui);
    return diperbarui;
  }

  async hapusTargetTabungan(id: string): Promise<void> {
    await this.repoTambahan.hapusTargetTabungan(id);
  }

  async buatAset(params: {
    idProfil: string;
    nama: string;
    kategori: KategoriAset;
    nilaiEstimasiInput: string;
    tanggalPerolehan: string;
    catatan: string;
  }): Promise<AsetPengguna> {
    const aset: AsetPengguna = {
      id: buatIdUnik('ast'),
      idProfil: params.idProfil,
      nama: validasiTeksWajib(params.nama, 'Nama aset', 80),
      kategori: params.kategori,
      nilaiEstimasi: validasiNominalPositif(params.nilaiEstimasiInput, 'Nilai estimasi aset'),
      tanggalPerolehan: validasiTanggalIso(params.tanggalPerolehan, 'Tanggal perolehan'),
      catatan: params.catatan.trim(),
      dibuatPada: new Date().toISOString(),
    };
    await this.repoTambahan.simpanAset(aset);
    return aset;
  }

  async hapusAset(id: string): Promise<void> {
    await this.repoTambahan.hapusAset(id);
  }

  async buatTransaksiBerulang(params: {
    idProfil: string;
    judul: string;
    jenis: 'pemasukan' | 'pengeluaran';
    nominalInput: string;
    idKategori: string | null;
    idDompet: string;
    frekuensi: FrekuensiBerulang;
    tanggalMulai: string;
  }): Promise<TransaksiBerulang> {
    const item: TransaksiBerulang = {
      id: buatIdUnik('rkr'),
      idProfil: params.idProfil,
      judul: validasiTeksWajib(params.judul, 'Judul transaksi berulang', 80),
      jenis: params.jenis,
      nominal: validasiNominalPositif(params.nominalInput, 'Nominal'),
      idKategori: params.idKategori,
      idDompet: params.idDompet,
      frekuensi: params.frekuensi,
      tanggalBerikutnya: validasiTanggalIso(params.tanggalMulai, 'Tanggal jadwal'),
      aktif: true,
      dibuatPada: new Date().toISOString(),
    };
    await this.repoTambahan.simpanTransaksiBerulang(item);
    return item;
  }

  async jalankanJadwalBerulang(item: TransaksiBerulang): Promise<Transaksi> {
    const dompet = await this.repoDompet.ambilBerdasarkanId(item.idDompet);
    if (!dompet) {
      throw new KesalahanValidasi('Dompet pada transaksi berulang ini sudah tidak tersedia.');
    }

    const kategori = item.idKategori
      ? await this.repoKategori.ambilBerdasarkanId(item.idKategori)
      : null;

    const sekarangIso = new Date().toISOString();
    const tx: Transaksi = {
      id: buatIdUnik('trx'),
      idProfil: item.idProfil,
      jenis: item.jenis,
      nominal: item.nominal,
      idKategori: kategori?.id ?? null,
      namaKategoriTersimpan: kategori?.nama ?? (item.jenis === 'pemasukan' ? 'Pendapatan Rutin' : 'Tagihan Rutin'),
      ikonKategoriTersimpan: kategori?.ikon ?? 'berulang',
      warnaKategoriTersimpan: kategori?.warna ?? '#2C4C54',
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal: ambilTanggalHariIni(),
      waktu: ambilWaktuSekarang(),
      sumberPemasukan: item.jenis === 'pemasukan' ? item.judul : '',
      penerima: item.jenis === 'pengeluaran' ? item.judul : '',
      metodePembayaran: dompet.jenis === 'tunai' ? 'Tunai' : 'Transfer Bank',
      catatan: `Otomatis dari jadwal berulang: ${item.judul}`,
      uriFotoBukti: null,
      apakahTransaksiUsaha: dompet.apakahDompetUsaha,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    await this.repoTransaksi.catatTransaksiAtomik(tx);

    let tanggalBerikutnya = item.tanggalBerikutnya;
    if (item.frekuensi === 'harian') {
      tanggalBerikutnya = tambahHariKeTanggal(item.tanggalBerikutnya, 1);
    } else if (item.frekuensi === 'mingguan') {
      tanggalBerikutnya = tambahHariKeTanggal(item.tanggalBerikutnya, 7);
    } else if (item.frekuensi === 'bulanan') {
      tanggalBerikutnya = tambahBulanKeTanggal(item.tanggalBerikutnya, 1);
    } else {
      tanggalBerikutnya = tambahBulanKeTanggal(item.tanggalBerikutnya, 12);
    }

    await this.repoTambahan.perbaruiTransaksiBerulang({
      ...item,
      tanggalBerikutnya,
    });

    return tx;
  }

  async hapusTransaksiBerulang(id: string): Promise<void> {
    await this.repoTambahan.hapusTransaksiBerulang(id);
  }

  async buatCatatanKeuangan(params: {
    idProfil: string;
    judul: string;
    isi: string;
    tanggal: string;
    nominalReferensiInput?: string;
  }): Promise<CatatanKeuangan> {
    const nominalReferensi = params.nominalReferensiInput?.trim()
      ? validasiNominalNonNegatif(params.nominalReferensiInput, 'Nominal referensi')
      : null;

    const catatan: CatatanKeuangan = {
      id: buatIdUnik('cat'),
      idProfil: params.idProfil,
      judul: validasiTeksWajib(params.judul, 'Judul catatan', 80),
      isi: validasiTeksWajib(params.isi, 'Isi catatan', 600),
      tanggal: validasiTanggalIso(params.tanggal, 'Tanggal catatan'),
      nominalReferensi,
      dibuatPada: new Date().toISOString(),
    };
    await this.repoTambahan.simpanCatatan(catatan);
    return catatan;
  }

  async hapusCatatanKeuangan(id: string): Promise<void> {
    await this.repoTambahan.hapusCatatan(id);
  }
}
