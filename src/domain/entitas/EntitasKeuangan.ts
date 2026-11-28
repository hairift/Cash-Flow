import {
  FrekuensiBerulang,
  JenisDompet,
  JenisPenggunaan,
  JenisTransaksi,
  JenisUtangPiutang,
  KategoriAset,
  MetodePembayaran,
  PeranPengguna,
  PeriodeAnggaran,
  StatusAnggaran,
  StatusUtangPiutang,
  TemaAplikasi,
} from './TipeUmum';
import { NilaiUang } from '../nilaiObjek/NilaiUang';

export interface ProfilPengguna {
  id: string;
  namaPengguna: string;
  peran: PeranPengguna;
  jenisPenggunaan: JenisPenggunaan;
  mataUang: string;
  formatTanggal: string;
  tema: TemaAplikasi;
  sembunyikanSaldo: boolean;
  modulUmkmAktif: boolean;
  notifikasiAktif: boolean;
  pengingatHarianAktif: boolean;
  pengingatJatuhTempoAktif: boolean;
  peringatanAnggaranAktif: boolean;
  ringkasanBerkalaAktif: boolean;
  pinAktif: boolean;
  sudahOnboarding: boolean;
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface Dompet {
  id: string;
  idProfil: string;
  nama: string;
  jenis: JenisDompet;
  saldoAwal: NilaiUang;
  saldoSaatIni: NilaiUang;
  apakahDompetUsaha: boolean;
  warna: string;
  ikon: string;
  aktif: boolean;
  dibuatPada: string;
}

export interface Kategori {
  id: string;
  idProfil: string;
  nama: string;
  jenis: 'pemasukan' | 'pengeluaran';
  ikon: string;
  warna: string;
  bawaan: boolean;
  aktif: boolean;
  dibuatPada: string;
}

export interface Transaksi {
  id: string;
  idProfil: string;
  jenis: JenisTransaksi;
  nominal: NilaiUang;
  idKategori: string | null;
  // Snapshot agar riwayat transaksi lama tetap utuh ketika kategori diubah atau dihapus
  namaKategoriTersimpan: string;
  ikonKategoriTersimpan: string;
  warnaKategoriTersimpan: string;
  idDompetAsal: string;
  namaDompetAsal?: string;
  idDompetTujuan: string | null;
  namaDompetTujuan?: string | null;
  tanggal: string; // YYYY-MM-DD
  waktu: string; // HH:mm
  sumberPemasukan: string;
  penerima: string;
  metodePembayaran: MetodePembayaran;
  catatan: string;
  uriFotoBukti: string | null;
  apakahTransaksiUsaha: boolean;
  jenisKhususUmkm: 'penjualan' | 'pembelian_stok' | 'modal_usaha' | 'biaya_operasional' | null;
  idReferensiUtang: string | null;
  dibuatPada: string;
  diperbaruiPada: string;
}

export interface Anggaran {
  id: string;
  idProfil: string;
  nama: string;
  periode: PeriodeAnggaran;
  idKategori: string | null;
  namaKategori?: string;
  batasNominal: NilaiUang;
  terpakaiNominal: NilaiUang;
  persentaseTerpakai: number;
  status: StatusAnggaran;
  apakahAnggaranUsaha: boolean;
  bulan: number; // 1-12
  tahun: number;
  mingguKe: number | null;
  aktif: boolean;
  dibuatPada: string;
}

export interface RiwayatAnggaran {
  periodeLabel: string;
  namaAnggaran: string;
  batasNominal: NilaiUang;
  terpakaiNominal: NilaiUang;
  persentase: number;
  status: StatusAnggaran;
}

export interface UtangPiutang {
  id: string;
  idProfil: string;
  jenis: JenisUtangPiutang;
  namaPihak: string;
  nominalTotal: NilaiUang;
  sisaKewajiban: NilaiUang;
  tanggalTransaksi: string;
  tanggalJatuhTempo: string;
  deskripsi: string;
  status: StatusUtangPiutang;
  idDompetTerkait: string;
  dibuatPada: string;
}

export interface CicilanUtangPiutang {
  id: string;
  idUtangPiutang: string;
  idTransaksi: string;
  idDompet: string;
  nominal: NilaiUang;
  tanggal: string;
  catatan: string;
  dibuatPada: string;
}

export interface ProdukUmkm {
  id: string;
  idProfil: string;
  kodeSku: string;
  nama: string;
  satuan: string;
  hargaBeli: NilaiUang;
  hargaJual: NilaiUang;
  kuantitasStok: number;
  stokMinimum: number;
  aktif: boolean;
  dibuatPada: string;
}

export interface PenjualanUmkm {
  id: string;
  idProfil: string;
  idTransaksi: string;
  idProduk: string | null;
  namaProdukTersimpan: string;
  kuantitas: number;
  hargaJualSatuan: NilaiUang;
  hargaBeliSatuan: NilaiUang;
  totalOmzet: NilaiUang;
  totalHpp: NilaiUang;
  labaKotor: NilaiUang;
  tanggal: string;
  catatan: string;
  dibuatPada: string;
}

export interface PembelianUmkm {
  id: string;
  idProfil: string;
  idTransaksi: string;
  idProduk: string | null;
  namaProdukTersimpan: string;
  pemasok: string;
  kuantitas: number;
  hargaBeliSatuan: NilaiUang;
  totalPembelian: NilaiUang;
  tanggal: string;
  catatan: string;
  dibuatPada: string;
}

export interface TargetTabungan {
  id: string;
  idProfil: string;
  nama: string;
  nominalTarget: NilaiUang;
  nominalTerkumpul: NilaiUang;
  tanggalTarget: string;
  idDompet: string | null;
  selesai: boolean;
  dibuatPada: string;
}

export interface AsetPengguna {
  id: string;
  idProfil: string;
  nama: string;
  kategori: KategoriAset;
  nilaiEstimasi: NilaiUang;
  tanggalPerolehan: string;
  catatan: string;
  dibuatPada: string;
}

export interface TransaksiBerulang {
  id: string;
  idProfil: string;
  judul: string;
  jenis: 'pemasukan' | 'pengeluaran';
  nominal: NilaiUang;
  idKategori: string | null;
  idDompet: string;
  frekuensi: FrekuensiBerulang;
  tanggalBerikutnya: string;
  aktif: boolean;
  dibuatPada: string;
}

export interface CatatanKeuangan {
  id: string;
  idProfil: string;
  judul: string;
  isi: string;
  tanggal: string;
  nominalReferensi: NilaiUang | null;
  dibuatPada: string;
}

export interface LaporanLabaRugiUmkm {
  totalOmzet: NilaiUang;
  totalHpp: NilaiUang;
  labaKotor: NilaiUang;
  totalBiayaOperasional: NilaiUang;
  labaBersih: NilaiUang;
  marginBersihPersen: number;
  totalPembelianStok: NilaiUang;
  totalModalDisetor: NilaiUang;
  jumlahTransaksiPenjualan: number;
}
