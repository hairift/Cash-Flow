import { Anggaran, LaporanLabaRugiUmkm, PembelianUmkm, PenjualanUmkm, Transaksi, UtangPiutang } from '../entitas/EntitasKeuangan';
import { StatusAnggaran } from '../entitas/TipeUmum';
import { NilaiUang } from '../nilaiObjek/NilaiUang';

export interface RingkasanArusKas {
  totalPemasukan: NilaiUang;
  totalPengeluaran: NilaiUang;
  selisih: NilaiUang;
}

export interface InfoKondisiKeuangan {
  statusLabel: string;
  tingkat: 'sehat' | 'waspada' | 'perhatian' | 'belum_ada_data';
  pesanRingkas: string;
  rasioTabunganPersen: number;
}

/**
 * Menghitung arus kas bersih tanpa menghitung transfer antardompet sebagai pemasukan/pengeluaran ganda.
 */
export function hitungRingkasanArusKas(daftarTransaksi: Transaksi[]): RingkasanArusKas {
  let totalPemasukan = NilaiUang.nol();
  let totalPengeluaran = NilaiUang.nol();

  for (const transaksi of daftarTransaksi) {
    if (transaksi.jenis === 'pemasukan') {
      totalPemasukan = totalPemasukan.tambah(transaksi.nominal);
    } else if (transaksi.jenis === 'pengeluaran') {
      totalPengeluaran = totalPengeluaran.tambah(transaksi.nominal);
    }
  }

  return {
    totalPemasukan,
    totalPengeluaran,
    selisih: totalPemasukan.kurang(totalPengeluaran),
  };
}

/**
 * Mengevaluasi status anggaran berdasarkan persentase penggunaan.
 * Batas peringatan ditetapkan pada >= 80%, dan terlampaui pada > 100%.
 */
export function evaluasiStatusAnggaran(
  batasNominal: NilaiUang,
  terpakaiNominal: NilaiUang,
): { persentase: number; status: StatusAnggaran } {
  const persentase = terpakaiNominal.persentaseTerhadap(batasNominal);
  if (persentase > 100) {
    return { persentase, status: 'terlampaui' };
  }
  if (persentase >= 80) {
    return { persentase, status: 'mendekati_batas' };
  }
  return { persentase, status: 'aman' };
}

/**
 * Menghitung laba rugi UMKM yang memperhitungkan omzet, HPP, dan biaya operasional.
 * Uang masuk modal usaha atau pembelian aset stok tidak langsung dianggap sebagai laba bersih.
 */
export function hitungLabaRugiUmkm(
  daftarPenjualan: PenjualanUmkm[],
  daftarPembelian: PembelianUmkm[],
  daftarTransaksiUsaha: Transaksi[],
): LaporanLabaRugiUmkm {
  let totalOmzet = NilaiUang.nol();
  let totalHpp = NilaiUang.nol();

  for (const jual of daftarPenjualan) {
    totalOmzet = totalOmzet.tambah(jual.totalOmzet);
    totalHpp = totalHpp.tambah(jual.totalHpp);
  }

  // Sertakan penjualan usaha manual yang tidak tercatat melalui item produk spesifik
  const idTransaksiPenjualanItem = new Set(daftarPenjualan.map((item) => item.idTransaksi));
  for (const tx of daftarTransaksiUsaha) {
    if (
      tx.apakahTransaksiUsaha &&
      tx.jenis === 'pemasukan' &&
      tx.jenisKhususUmkm === 'penjualan' &&
      !idTransaksiPenjualanItem.has(tx.id)
    ) {
      totalOmzet = totalOmzet.tambah(tx.nominal);
    }
  }

  let totalBiayaOperasional = NilaiUang.nol();
  let totalModalDisetor = NilaiUang.nol();
  for (const tx of daftarTransaksiUsaha) {
    if (!tx.apakahTransaksiUsaha) {
      continue;
    }
    if (tx.jenis === 'pemasukan' && tx.jenisKhususUmkm === 'modal_usaha') {
      totalModalDisetor = totalModalDisetor.tambah(tx.nominal);
    } else if (
      tx.jenis === 'pengeluaran' &&
      tx.jenisKhususUmkm !== 'pembelian_stok'
    ) {
      totalBiayaOperasional = totalBiayaOperasional.tambah(tx.nominal);
    }
  }

  let totalPembelianStok = NilaiUang.nol();
  for (const beli of daftarPembelian) {
    totalPembelianStok = totalPembelianStok.tambah(beli.totalPembelian);
  }

  const labaKotor = totalOmzet.kurang(totalHpp);
  const labaBersih = labaKotor.kurang(totalBiayaOperasional);
  const marginBersihPersen = labaBersih.persentaseTerhadap(totalOmzet);

  return {
    totalOmzet,
    totalHpp,
    labaKotor,
    totalBiayaOperasional,
    labaBersih,
    marginBersihPersen,
    totalPembelianStok,
    totalModalDisetor,
    jumlahTransaksiPenjualan: daftarPenjualan.length + daftarTransaksiUsaha.filter(
      (tx) => tx.apakahTransaksiUsaha && tx.jenisKhususUmkm === 'penjualan' && !idTransaksiPenjualanItem.has(tx.id),
    ).length,
  };
}

/**
 * Menghasilkan evaluasi kondisi keuangan secara deterministik dari data transaksi, anggaran, dan utang nyata.
 */
export function evaluasiKondisiKeuangan(params: {
  pemasukanBulanIni: NilaiUang;
  pengeluaranBulanIni: NilaiUang;
  daftarAnggaran: Anggaran[];
  daftarUtangAktif: UtangPiutang[];
  tanggalHariIni: string;
}): InfoKondisiKeuangan {
  const { pemasukanBulanIni, pengeluaranBulanIni, daftarAnggaran, daftarUtangAktif, tanggalHariIni } = params;

  if (pemasukanBulanIni.apakahNolAtauNegatif() && pengeluaranBulanIni.apakahNolAtauNegatif()) {
    return {
      statusLabel: 'Belum Ada Arus Kas Bulan Ini',
      tingkat: 'belum_ada_data',
      pesanRingkas: 'Catat pemasukan atau pengeluaran pertama Anda untuk melihat analisis kondisi keuangan.',
      rasioTabunganPersen: 0,
    };
  }

  const anggaranMelebihi = daftarAnggaran.filter((a) => a.status === 'terlampaui').length;
  const utangJatuhTempo = daftarUtangAktif.filter(
    (u) => u.jenis === 'utang' && u.status !== 'lunas' && u.tanggalJatuhTempo < tanggalHariIni,
  ).length;

  const selisih = pemasukanBulanIni.kurang(pengeluaranBulanIni);
  const rasioTabunganPersen = pemasukanBulanIni.apakahNolAtauNegatif()
    ? 0
    : Math.max(-100, selisih.persentaseTerhadap(pemasukanBulanIni));

  if (selisih.apakahNegatif() || utangJatuhTempo > 0) {
    return {
      statusLabel: 'Perlu Perhatian Segera',
      tingkat: 'perhatian',
      pesanRingkas:
        utangJatuhTempo > 0
          ? `Terdapat ${utangJatuhTempo} utang melewati jatuh tempo dan pengeluaran perlu dikendalikan.`
          : 'Pengeluaran bulan ini melebihi pemasukan. Evaluasi pos belanja non-prioritas.',
      rasioTabunganPersen,
    };
  }

  if (anggaranMelebihi > 0 || (rasioTabunganPersen < 10 && !pemasukanBulanIni.apakahNolAtauNegatif())) {
    return {
      statusLabel: 'Waspada Batas Anggaran',
      tingkat: 'waspada',
      pesanRingkas:
        anggaranMelebihi > 0
          ? `${anggaranMelebihi} pos anggaran telah melewati batas. Tahan pengeluaran kategori terkait.`
          : 'Arus kas positif, namun sisa surplus di bawah 10% dari pemasukan.',
      rasioTabunganPersen,
    };
  }

  return {
    statusLabel: 'Arus Kas Sehat',
    tingkat: 'sehat',
    pesanRingkas: `Surplus ${rasioTabunganPersen.toFixed(0)}% dari pemasukan bulan ini dan seluruh pos anggaran terkendali.`,
    rasioTabunganPersen,
  };
}
