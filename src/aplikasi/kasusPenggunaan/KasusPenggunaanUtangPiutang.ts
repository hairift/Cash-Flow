import { CicilanUtangPiutang, Transaksi, UtangPiutang } from '../../domain/entitas/EntitasKeuangan';
import { JenisUtangPiutang } from '../../domain/entitas/TipeUmum';
import { IRepositoriDompet, IRepositoriUtangPiutang } from '../../domain/repositori/AntarmukaRepositori';
import { ambilTanggalHariIni, ambilWaktuSekarang, buatIdUnik } from '../alat/FormatTanggalIndonesia';
import { KesalahanValidasi, validasiNominalPositif, validasiTanggalIso, validasiTeksWajib } from '../validasi/ValidasiInputKeuangan';

export class KasusPenggunaanUtangPiutang {
  constructor(
    private readonly repoUtang: IRepositoriUtangPiutang,
    private readonly repoDompet: IRepositoriDompet,
  ) {}

  async ambilSemua(idProfil: string): Promise<UtangPiutang[]> {
    return this.repoUtang.ambilSemua(idProfil);
  }

  async ambilRiwayatCicilan(idUtangPiutang: string): Promise<CicilanUtangPiutang[]> {
    return this.repoUtang.ambilCicilan(idUtangPiutang);
  }

  async buatCatatanUtangPiutang(params: {
    idProfil: string;
    jenis: JenisUtangPiutang;
    namaPihak: string;
    nominalInput: string;
    tanggalTransaksi: string;
    tanggalJatuhTempo: string;
    deskripsi: string;
    idDompetTerkait: string;
  }): Promise<UtangPiutang> {
    const namaPihak = validasiTeksWajib(params.namaPihak, 'Nama pihak terkait', 80);
    const nominal = validasiNominalPositif(params.nominalInput, 'Nominal');
    const tanggalTransaksi = validasiTanggalIso(params.tanggalTransaksi, 'Tanggal transaksi');
    const tanggalJatuhTempo = validasiTanggalIso(params.tanggalJatuhTempo, 'Tanggal jatuh tempo');

    if (tanggalJatuhTempo < tanggalTransaksi) {
      throw new KesalahanValidasi('Tanggal jatuh tempo tidak boleh lebih awal dari tanggal transaksi.');
    }

    const dompet = await this.repoDompet.ambilBerdasarkanId(params.idDompetTerkait);
    if (!dompet || dompet.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Dompet terkait tidak ditemukan.');
    }

    const entitas: UtangPiutang = {
      id: buatIdUnik('utg'),
      idProfil: params.idProfil,
      jenis: params.jenis,
      namaPihak,
      nominalTotal: nominal,
      sisaKewajiban: nominal,
      tanggalTransaksi,
      tanggalJatuhTempo,
      deskripsi: params.deskripsi.trim(),
      status: 'belum_lunas',
      idDompetTerkait: dompet.id,
      dibuatPada: new Date().toISOString(),
    };

    await this.repoUtang.simpan(entitas);
    return entitas;
  }

  /**
   * Mencatat pembayaran utang atau penerimaan piutang sekaligus memperbarui saldo dompet
   * dalam satu transaksi atomik agar tidak terjadi pencatatan ganda.
   */
  async catatPembayaranAtauPenerimaan(params: {
    utangPiutang: UtangPiutang;
    nominalBayarInput: string;
    idDompet: string;
    tanggal?: string;
    catatan?: string;
  }): Promise<UtangPiutang> {
    const { utangPiutang } = params;
    if (utangPiutang.status === 'lunas' || utangPiutang.sisaKewajiban.apakahNolAtauNegatif()) {
      throw new KesalahanValidasi('Catatan utang/piutang ini sudah berstatus lunas.');
    }

    const nominalBayar = validasiNominalPositif(params.nominalBayarInput, 'Nominal pembayaran');
    if (nominalBayar.lebihBesarDari(utangPiutang.sisaKewajiban)) {
      throw new KesalahanValidasi(
        `Nominal melebihi sisa kewajiban sebesar ${utangPiutang.sisaKewajiban.keRupiah()}.`,
      );
    }

    const dompet = await this.repoDompet.ambilBerdasarkanId(params.idDompet);
    if (!dompet || dompet.idProfil !== utangPiutang.idProfil) {
      throw new KesalahanValidasi('Dompet tujuan/sumber tidak ditemukan.');
    }

    if (utangPiutang.jenis === 'utang' && dompet.saldoSaatIni.lebihKecilDari(nominalBayar)) {
      throw new KesalahanValidasi(
        `Saldo ${dompet.nama} tidak mencukupi untuk membayar cicilan utang ini.`,
      );
    }

    const tanggal = params.tanggal ? validasiTanggalIso(params.tanggal) : ambilTanggalHariIni();
    const sisaBaru = utangPiutang.sisaKewajiban.kurang(nominalBayar);
    const statusBaru = sisaBaru.apakahNolAtauNegatif() ? 'lunas' : 'cicilan';

    const utangDiperbarui: UtangPiutang = {
      ...utangPiutang,
      sisaKewajiban: sisaBaru,
      status: statusBaru,
    };

    const idTransaksi = buatIdUnik('trx');
    const sekarangIso = new Date().toISOString();
    const apakahBayarUtang = utangPiutang.jenis === 'utang';
    const labelKategori = apakahBayarUtang ? 'Cicilan Utang' : 'Piutang Diterima';

    const transaksiTerkait: Transaksi = {
      id: idTransaksi,
      idProfil: utangPiutang.idProfil,
      jenis: apakahBayarUtang ? 'pengeluaran' : 'pemasukan',
      nominal: nominalBayar,
      idKategori: null,
      namaKategoriTersimpan: labelKategori,
      ikonKategoriTersimpan: apakahBayarUtang ? 'utang' : 'piutang',
      warnaKategoriTersimpan: apakahBayarUtang ? '#B32E2E' : '#156E4B',
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal,
      waktu: ambilWaktuSekarang(),
      sumberPemasukan: apakahBayarUtang ? '' : utangPiutang.namaPihak,
      penerima: apakahBayarUtang ? utangPiutang.namaPihak : '',
      metodePembayaran: dompet.jenis === 'tunai' ? 'Tunai' : 'Transfer Bank',
      catatan:
        params.catatan?.trim() ||
        `${apakahBayarUtang ? 'Pembayaran utang ke' : 'Penerimaan piutang dari'} ${utangPiutang.namaPihak}`,
      uriFotoBukti: null,
      apakahTransaksiUsaha: dompet.apakahDompetUsaha,
      jenisKhususUmkm: null,
      idReferensiUtang: utangPiutang.id,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    const cicilan: CicilanUtangPiutang = {
      id: buatIdUnik('ccl'),
      idUtangPiutang: utangPiutang.id,
      idTransaksi,
      idDompet: dompet.id,
      nominal: nominalBayar,
      tanggal,
      catatan: params.catatan?.trim() || (statusBaru === 'lunas' ? 'Pelunasan' : 'Cicilan bertahap'),
      dibuatPada: sekarangIso,
    };

    await this.repoUtang.catatPembayaranAtomik({
      utangPiutang: utangDiperbarui,
      cicilan,
      transaksiTerkait,
    });

    return utangDiperbarui;
  }

  async hapusCatatan(idUtangPiutang: string): Promise<void> {
    await this.repoUtang.hapus(idUtangPiutang);
  }
}
