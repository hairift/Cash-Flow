import { hitungLabaRugiUmkm } from '../../domain/aturanBisnis/AturanKeuangan';
import {
  LaporanLabaRugiUmkm,
  PembelianUmkm,
  PenjualanUmkm,
  ProdukUmkm,
  Transaksi,
} from '../../domain/entitas/EntitasKeuangan';
import { MetodePembayaran } from '../../domain/entitas/TipeUmum';
import {
  IRepositoriDompet,
  IRepositoriTransaksi,
  IRepositoriUmkm,
} from '../../domain/repositori/AntarmukaRepositori';
import { buatIdUnik } from '../alat/FormatTanggalIndonesia';
import {
  KesalahanValidasi,
  validasiKuantitasBulatPositif,
  validasiNominalNonNegatif,
  validasiNominalPositif,
  validasiTanggalIso,
  validasiTeksWajib,
  validasiWaktu,
} from '../validasi/ValidasiInputKeuangan';

export class KasusPenggunaanUmkm {
  constructor(
    private readonly repoUmkm: IRepositoriUmkm,
    private readonly repoTransaksi: IRepositoriTransaksi,
    private readonly repoDompet: IRepositoriDompet,
  ) {}

  async ambilDaftarProduk(idProfil: string): Promise<ProdukUmkm[]> {
    return this.repoUmkm.ambilSemuaProduk(idProfil);
  }

  async simpanProduk(params: {
    id?: string;
    idProfil: string;
    kodeSku: string;
    nama: string;
    satuan: string;
    hargaBeliInput: string;
    hargaJualInput: string;
    kuantitasStok: number;
    stokMinimum?: number;
  }): Promise<ProdukUmkm> {
    const nama = validasiTeksWajib(params.nama, 'Nama barang/jasa', 80);
    const satuan = validasiTeksWajib(params.satuan || 'pcs', 'Satuan', 20);
    const hargaBeli = validasiNominalNonNegatif(params.hargaBeliInput, 'Harga beli (HPP)');
    const hargaJual = validasiNominalPositif(params.hargaJualInput, 'Harga jual');

    if (!Number.isInteger(params.kuantitasStok) || params.kuantitasStok < 0) {
      throw new KesalahanValidasi('Stok awal harus bilangan bulat 0 atau lebih.');
    }

    const entitas: ProdukUmkm = {
      id: params.id ?? buatIdUnik('prd'),
      idProfil: params.idProfil,
      kodeSku: params.kodeSku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      nama,
      satuan,
      hargaBeli,
      hargaJual,
      kuantitasStok: params.kuantitasStok,
      stokMinimum: params.stokMinimum ?? 5,
      aktif: true,
      dibuatPada: new Date().toISOString(),
    };

    if (params.id) {
      await this.repoUmkm.perbaruiProduk(entitas);
    } else {
      await this.repoUmkm.simpanProduk(entitas);
    }
    return entitas;
  }

  async hapusProduk(idProduk: string): Promise<void> {
    await this.repoUmkm.hapusProduk(idProduk);
  }

  async catatPenjualanProduk(params: {
    idProfil: string;
    idProduk: string;
    kuantitas: number;
    idDompetTujuan: string;
    tanggal: string;
    waktu: string;
    metodePembayaran: MetodePembayaran;
    pelanggan?: string;
    catatan?: string;
    hargaJualOverrideInput?: string;
  }): Promise<PenjualanUmkm> {
    const kuantitas = validasiKuantitasBulatPositif(params.kuantitas, 'Kuantitas terjual');
    const tanggal = validasiTanggalIso(params.tanggal);
    const waktu = validasiWaktu(params.waktu);

    const produk = await this.repoUmkm.ambilProdukBerdasarkanId(params.idProduk);
    if (!produk || produk.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Produk UMKM tidak ditemukan.');
    }
    if (produk.kuantitasStok < kuantitas) {
      throw new KesalahanValidasi(
        `Stok "${produk.nama}" tersisa ${produk.kuantitasStok} ${produk.satuan}, tidak cukup untuk menjual ${kuantitas} ${produk.satuan}.`,
      );
    }

    const dompet = await this.repoDompet.ambilBerdasarkanId(params.idDompetTujuan);
    if (!dompet || dompet.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Dompet usaha tujuan tidak ditemukan.');
    }

    const hargaJualSatuan = params.hargaJualOverrideInput
      ? validasiNominalPositif(params.hargaJualOverrideInput, 'Harga jual satuan')
      : produk.hargaJual;

    const totalOmzet = hargaJualSatuan.kali(kuantitas);
    const totalHpp = produk.hargaBeli.kali(kuantitas);
    const labaKotor = totalOmzet.kurang(totalHpp);
    const idTransaksi = buatIdUnik('trx');
    const sekarangIso = new Date().toISOString();

    const transaksi: Transaksi = {
      id: idTransaksi,
      idProfil: params.idProfil,
      jenis: 'pemasukan',
      nominal: totalOmzet,
      idKategori: null,
      namaKategoriTersimpan: 'Penjualan UMKM',
      ikonKategoriTersimpan: 'toko',
      warnaKategoriTersimpan: '#145340',
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal,
      waktu,
      sumberPemasukan: params.pelanggan?.trim() || 'Pelanggan Toko',
      penerima: '',
      metodePembayaran: params.metodePembayaran,
      catatan: params.catatan?.trim() || `Penjualan ${kuantitas} ${produk.satuan} ${produk.nama}`,
      uriFotoBukti: null,
      apakahTransaksiUsaha: true,
      jenisKhususUmkm: 'penjualan',
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    const penjualan: PenjualanUmkm = {
      id: buatIdUnik('jua'),
      idProfil: params.idProfil,
      idTransaksi,
      idProduk: produk.id,
      namaProdukTersimpan: produk.nama,
      kuantitas,
      hargaJualSatuan,
      hargaBeliSatuan: produk.hargaBeli,
      totalOmzet,
      totalHpp,
      labaKotor,
      tanggal,
      catatan: transaksi.catatan,
      dibuatPada: sekarangIso,
    };

    await this.repoUmkm.catatPenjualanAtomik(penjualan, transaksi);
    return penjualan;
  }

  async catatPembelianStok(params: {
    idProfil: string;
    idProduk: string;
    kuantitas: number;
    hargaBeliSatuanInput: string;
    idDompetSumber: string;
    pemasok: string;
    tanggal: string;
    waktu: string;
    catatan?: string;
  }): Promise<PembelianUmkm> {
    const kuantitas = validasiKuantitasBulatPositif(params.kuantitas, 'Kuantitas pembelian');
    const hargaBeliSatuan = validasiNominalPositif(params.hargaBeliSatuanInput, 'Harga beli satuan');
    const tanggal = validasiTanggalIso(params.tanggal);
    const waktu = validasiWaktu(params.waktu);

    const produk = await this.repoUmkm.ambilProdukBerdasarkanId(params.idProduk);
    if (!produk || produk.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Produk yang akan ditambah stoknya tidak ditemukan.');
    }

    const dompet = await this.repoDompet.ambilBerdasarkanId(params.idDompetSumber);
    if (!dompet || dompet.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Dompet sumber tidak ditemukan.');
    }

    const totalPembelian = hargaBeliSatuan.kali(kuantitas);
    const idTransaksi = buatIdUnik('trx');
    const sekarangIso = new Date().toISOString();
    const pemasok = params.pemasok.trim() || 'Pemasok Umum';

    const transaksi: Transaksi = {
      id: idTransaksi,
      idProfil: params.idProfil,
      jenis: 'pengeluaran',
      nominal: totalPembelian,
      idKategori: null,
      namaKategoriTersimpan: 'Pembelian Stok Barang',
      ikonKategoriTersimpan: 'kotak',
      warnaKategoriTersimpan: '#2C4C54',
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal,
      waktu,
      sumberPemasukan: '',
      penerima: pemasok,
      metodePembayaran: dompet.jenis === 'tunai' ? 'Tunai' : 'Transfer Bank',
      catatan: params.catatan?.trim() || `Kulakan ${kuantitas} ${produk.satuan} ${produk.nama}`,
      uriFotoBukti: null,
      apakahTransaksiUsaha: true,
      jenisKhususUmkm: 'pembelian_stok',
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    const pembelian: PembelianUmkm = {
      id: buatIdUnik('bli'),
      idProfil: params.idProfil,
      idTransaksi,
      idProduk: produk.id,
      namaProdukTersimpan: produk.nama,
      pemasok,
      kuantitas,
      hargaBeliSatuan,
      totalPembelian,
      tanggal,
      catatan: transaksi.catatan,
      dibuatPada: sekarangIso,
    };

    const produkDiperbarui: ProdukUmkm = {
      ...produk,
      hargaBeli: hargaBeliSatuan,
      kuantitasStok: produk.kuantitasStok + kuantitas,
    };

    await this.repoUmkm.catatPembelianAtomik(pembelian, transaksi, produkDiperbarui);
    return pembelian;
  }

  async catatModalAtauBiayaOperasional(params: {
    idProfil: string;
    tipe: 'modal_usaha' | 'biaya_operasional';
    nominalInput: string;
    idDompet: string;
    tanggal: string;
    waktu: string;
    keterangan: string;
  }): Promise<Transaksi> {
    const nominal = validasiNominalPositif(params.nominalInput, 'Nominal');
    const tanggal = validasiTanggalIso(params.tanggal);
    const waktu = validasiWaktu(params.waktu);
    const keterangan = validasiTeksWajib(params.keterangan, 'Keterangan', 160);

    const dompet = await this.repoDompet.ambilBerdasarkanId(params.idDompet);
    if (!dompet || dompet.idProfil !== params.idProfil) {
      throw new KesalahanValidasi('Dompet tidak ditemukan.');
    }

    const adalahModal = params.tipe === 'modal_usaha';
    const sekarangIso = new Date().toISOString();
    const transaksi: Transaksi = {
      id: buatIdUnik('trx'),
      idProfil: params.idProfil,
      jenis: adalahModal ? 'pemasukan' : 'pengeluaran',
      nominal,
      idKategori: null,
      namaKategoriTersimpan: adalahModal ? 'Modal Usaha' : 'Operasional Usaha',
      ikonKategoriTersimpan: adalahModal ? 'brankas' : 'operasional',
      warnaKategoriTersimpan: adalahModal ? '#145340' : '#B84E1B',
      idDompetAsal: dompet.id,
      namaDompetAsal: dompet.nama,
      idDompetTujuan: null,
      namaDompetTujuan: null,
      tanggal,
      waktu,
      sumberPemasukan: adalahModal ? 'Setoran Modal Pemilik' : '',
      penerima: adalahModal ? '' : 'Biaya Operasional',
      metodePembayaran: dompet.jenis === 'tunai' ? 'Tunai' : 'Transfer Bank',
      catatan: keterangan,
      uriFotoBukti: null,
      apakahTransaksiUsaha: true,
      jenisKhususUmkm: params.tipe,
      idReferensiUtang: null,
      dibuatPada: sekarangIso,
      diperbaruiPada: sekarangIso,
    };

    await this.repoTransaksi.catatTransaksiAtomik(transaksi);
    return transaksi;
  }

  async ambilRingkasanUmkm(idProfil: string, tanggalMulai?: string, tanggalSelesai?: string): Promise<{
    labaRugi: LaporanLabaRugiUmkm;
    riwayatPenjualan: PenjualanUmkm[];
    riwayatPembelian: PembelianUmkm[];
  }> {
    const [riwayatPenjualan, riwayatPembelian, transaksiUsaha] = await Promise.all([
      this.repoUmkm.ambilRiwayatPenjualan(idProfil, tanggalMulai, tanggalSelesai),
      this.repoUmkm.ambilRiwayatPembelian(idProfil, tanggalMulai, tanggalSelesai),
      this.repoTransaksi.ambilDaftar(idProfil, {
        khususUsaha: true,
        tanggalMulai,
        tanggalSelesai,
      }),
    ]);

    return {
      labaRugi: hitungLabaRugiUmkm(riwayatPenjualan, riwayatPembelian, transaksiUsaha),
      riwayatPenjualan,
      riwayatPembelian,
    };
  }
}
