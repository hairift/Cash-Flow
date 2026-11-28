import {
  Anggaran,
  AsetPengguna,
  CatatanKeuangan,
  CicilanUtangPiutang,
  Dompet,
  Kategori,
  PembelianUmkm,
  PenjualanUmkm,
  ProdukUmkm,
  ProfilPengguna,
  RiwayatAnggaran,
  TargetTabungan,
  Transaksi,
  TransaksiBerulang,
  UtangPiutang,
} from '../entitas/EntitasKeuangan';
import { PengurutanTransaksi, PeriodeAnggaran } from '../entitas/TipeUmum';

export interface FilterTransaksi {
  kataKunci?: string;
  jenis?: 'pemasukan' | 'pengeluaran' | 'transfer' | 'semua';
  idKategori?: string;
  idDompet?: string;
  tanggalMulai?: string;
  tanggalSelesai?: string;
  nominalMinimum?: string;
  nominalMaksimum?: string;
  khususUsaha?: boolean;
  urutan?: PengurutanTransaksi;
}

export interface IRepositoriProfil {
  ambilSemuaProfil(): Promise<ProfilPengguna[]>;
  ambilProfilAktif(): Promise<ProfilPengguna | null>;
  simpanProfil(profil: ProfilPengguna): Promise<void>;
  perbaruiProfil(profil: ProfilPengguna): Promise<void>;
  aturProfilAktif(idProfil: string): Promise<void>;
}

export interface IRepositoriDompet {
  ambilSemua(idProfil: string, hanyaAktif?: boolean): Promise<Dompet[]>;
  ambilBerdasarkanId(idDompet: string): Promise<Dompet | null>;
  simpan(dompet: Dompet): Promise<void>;
  perbarui(dompet: Dompet): Promise<void>;
  hitungTransaksiTerkait(idDompet: string): Promise<number>;
  hapus(idDompet: string): Promise<void>;
}

export interface IRepositoriKategori {
  ambilSemua(idProfil: string, jenis?: 'pemasukan' | 'pengeluaran'): Promise<Kategori[]>;
  ambilBerdasarkanId(idKategori: string): Promise<Kategori | null>;
  simpan(kategori: Kategori): Promise<void>;
  perbarui(kategori: Kategori): Promise<void>;
  hitungTransaksiTerkait(idKategori: string): Promise<number>;
  hapus(idKategori: string): Promise<void>;
}

export interface IRepositoriTransaksi {
  ambilDaftar(idProfil: string, filter?: FilterTransaksi): Promise<Transaksi[]>;
  ambilBerdasarkanId(idTransaksi: string): Promise<Transaksi | null>;
  catatTransaksiAtomik(transaksi: Transaksi): Promise<void>;
  perbaruiTransaksiAtomik(transaksiLama: Transaksi, transaksiBaru: Transaksi): Promise<void>;
  hapusTransaksiAtomik(idTransaksi: string): Promise<void>;
}

export interface IRepositoriAnggaran {
  ambilBerdasarkanPeriode(idProfil: string, bulan: number, tahun: number): Promise<Anggaran[]>;
  ambilRiwayat(idProfil: string): Promise<RiwayatAnggaran[]>;
  simpan(anggaran: Anggaran): Promise<void>;
  perbarui(anggaran: Anggaran): Promise<void>;
  hapus(idAnggaran: string): Promise<void>;
  hitungTerpakai(
    idProfil: string,
    periode: PeriodeAnggaran,
    idKategori: string | null,
    apakahAnggaranUsaha: boolean,
    tanggalMulai: string,
    tanggalSelesai: string,
  ): Promise<string>;
}

export interface IRepositoriUtangPiutang {
  ambilSemua(idProfil: string): Promise<UtangPiutang[]>;
  ambilCicilan(idUtangPiutang: string): Promise<CicilanUtangPiutang[]>;
  simpan(entitas: UtangPiutang): Promise<void>;
  catatPembayaranAtomik(params: {
    utangPiutang: UtangPiutang;
    cicilan: CicilanUtangPiutang;
    transaksiTerkait: Transaksi;
  }): Promise<void>;
  hapus(idUtangPiutang: string): Promise<void>;
}

export interface IRepositoriUmkm {
  ambilSemuaProduk(idProfil: string): Promise<ProdukUmkm[]>;
  ambilProdukBerdasarkanId(idProduk: string): Promise<ProdukUmkm | null>;
  simpanProduk(produk: ProdukUmkm): Promise<void>;
  perbaruiProduk(produk: ProdukUmkm): Promise<void>;
  hapusProduk(idProduk: string): Promise<void>;
  ambilRiwayatPenjualan(idProfil: string, tanggalMulai?: string, tanggalSelesai?: string): Promise<PenjualanUmkm[]>;
  ambilRiwayatPembelian(idProfil: string, tanggalMulai?: string, tanggalSelesai?: string): Promise<PembelianUmkm[]>;
  catatPenjualanAtomik(penjualan: PenjualanUmkm, transaksi: Transaksi): Promise<void>;
  catatPembelianAtomik(pembelian: PembelianUmkm, transaksi: Transaksi, produkBaru?: ProdukUmkm): Promise<void>;
}

export interface IRepositoriFiturTambahan {
  ambilTargetTabungan(idProfil: string): Promise<TargetTabungan[]>;
  simpanTargetTabungan(target: TargetTabungan): Promise<void>;
  perbaruiTargetTabungan(target: TargetTabungan): Promise<void>;
  hapusTargetTabungan(id: string): Promise<void>;
  ambilAset(idProfil: string): Promise<AsetPengguna[]>;
  simpanAset(aset: AsetPengguna): Promise<void>;
  hapusAset(id: string): Promise<void>;
  ambilTransaksiBerulang(idProfil: string): Promise<TransaksiBerulang[]>;
  simpanTransaksiBerulang(item: TransaksiBerulang): Promise<void>;
  perbaruiTransaksiBerulang(item: TransaksiBerulang): Promise<void>;
  hapusTransaksiBerulang(id: string): Promise<void>;
  ambilCatatan(idProfil: string): Promise<CatatanKeuangan[]>;
  simpanCatatan(catatan: CatatanKeuangan): Promise<void>;
  hapusCatatan(id: string): Promise<void>;
}

export interface IRepositoriBackup {
  eksporSemuaData(): Promise<Record<string, unknown>>;
  pulihkanSemuaDataAtomik(payload: Record<string, unknown>): Promise<void>;
}
