import { hitungRingkasanArusKas } from '../../domain/aturanBisnis/AturanKeuangan';
import { Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import { IRepositoriDompet, IRepositoriTransaksi } from '../../domain/repositori/AntarmukaRepositori';
import { formatTanggalIndonesia, tambahHariKeTanggal } from '../alat/FormatTanggalIndonesia';
import { ILayananEksporLaporan } from '../layanan/AntarmukaLayanan';

export type JenisLaporanKeuangan =
  | 'harian'
  | 'mingguan'
  | 'bulanan'
  | 'tahunan'
  | 'pemasukan'
  | 'pengeluaran'
  | 'per_kategori'
  | 'per_dompet'
  | 'arus_kas';

export interface RincianKelompokLaporan {
  nama: string;
  warna: string;
  total: NilaiUang;
  persentase: number;
  jumlahTransaksi: number;
}

export interface TitikArusKasPeriode {
  label: string;
  pemasukan: number;
  pengeluaran: number;
}

export interface HasilLaporanKeuangan {
  jenis: JenisLaporanKeuangan;
  tanggalMulai: string;
  tanggalSelesai: string;
  totalPemasukan: NilaiUang;
  totalPengeluaran: NilaiUang;
  selisihBersih: NilaiUang;
  saldoAkhirSeluruhDompet: NilaiUang;
  perbandinganPemasukanPersen: number;
  perbandinganPengeluaranPersen: number;
  pemasukanPeriodeSebelumnya: NilaiUang;
  pengeluaranPeriodeSebelumnya: NilaiUang;
  rincianKategori: RincianKelompokLaporan[];
  rincianDompet: RincianKelompokLaporan[];
  seriGrafik: TitikArusKasPeriode[];
  daftarTransaksi: Transaksi[];
}

export class KasusPenggunaanLaporan {
  constructor(
    private readonly repoTransaksi: IRepositoriTransaksi,
    private readonly repoDompet: IRepositoriDompet,
    private readonly layananEkspor?: ILayananEksporLaporan,
  ) {}

  async buatLaporan(params: {
    idProfil: string;
    jenis: JenisLaporanKeuangan;
    tanggalMulai: string;
    tanggalSelesai: string;
    idKategori?: string;
    idDompet?: string;
  }): Promise<HasilLaporanKeuangan> {
    const jenisFilterTransaksi =
      params.jenis === 'pemasukan'
        ? 'pemasukan'
        : params.jenis === 'pengeluaran'
          ? 'pengeluaran'
          : 'semua';

    const daftarTransaksi = await this.repoTransaksi.ambilDaftar(params.idProfil, {
      jenis: jenisFilterTransaksi,
      idKategori: params.idKategori,
      idDompet: params.idDompet,
      tanggalMulai: params.tanggalMulai,
      tanggalSelesai: params.tanggalSelesai,
      urutan: 'terbaru',
    });

    const ringkasan = hitungRingkasanArusKas(daftarTransaksi);

    // Hitung periode pembanding dengan durasi hari yang sama persis tepat sebelum tanggalMulai
    const selisihHari = Math.max(
      1,
      Math.round(
        (new Date(params.tanggalSelesai).getTime() - new Date(params.tanggalMulai).getTime()) /
          86400000,
      ) + 1,
    );
    const selesaiSebelumnya = tambahHariKeTanggal(params.tanggalMulai, -1);
    const mulaiSebelumnya = tambahHariKeTanggal(selesaiSebelumnya, -(selisihHari - 1));

    const daftarSebelumnya = await this.repoTransaksi.ambilDaftar(params.idProfil, {
      jenis: jenisFilterTransaksi,
      idKategori: params.idKategori,
      idDompet: params.idDompet,
      tanggalMulai: mulaiSebelumnya,
      tanggalSelesai: selesaiSebelumnya,
    });
    const ringkasanSebelum = hitungRingkasanArusKas(daftarSebelumnya);

    const hitungDeltaPersen = (sekarang: NilaiUang, sebelum: NilaiUang): number => {
      if (sebelum.apakahNolAtauNegatif()) {
        return sekarang.apakahNolAtauNegatif() ? 0 : 100;
      }
      return sekarang.kurang(sebelum).persentaseTerhadap(sebelum);
    };

    const daftarDompet = await this.repoDompet.ambilSemua(params.idProfil, true);
    const dompetTerpilih = params.idDompet
      ? daftarDompet.filter((d) => d.id === params.idDompet)
      : daftarDompet;
    const saldoAkhirSeluruhDompet = dompetTerpilih.reduce(
      (acc, d) => acc.tambah(d.saldoSaatIni),
      NilaiUang.nol(),
    );

    const petaKategori = new Map<string, { nama: string; warna: string; total: NilaiUang; count: number }>();
    const fokusPengelompokan = params.jenis === 'pemasukan' ? 'pemasukan' : 'pengeluaran';
    let dasarTotalKategori = NilaiUang.nol();

    for (const tx of daftarTransaksi) {
      if (tx.jenis !== fokusPengelompokan) {
        continue;
      }
      dasarTotalKategori = dasarTotalKategori.tambah(tx.nominal);
      const kunci = tx.namaKategoriTersimpan || 'Lainnya';
      const ada = petaKategori.get(kunci) ?? {
        nama: kunci,
        warna: tx.warnaKategoriTersimpan || '#145340',
        total: NilaiUang.nol(),
        count: 0,
      };
      ada.total = ada.total.tambah(tx.nominal);
      ada.count += 1;
      petaKategori.set(kunci, ada);
    }

    const rincianKategori: RincianKelompokLaporan[] = Array.from(petaKategori.values())
      .sort((a, b) => (b.total.lebihBesarDari(a.total) ? 1 : -1))
      .map((item) => ({
        nama: item.nama,
        warna: item.warna,
        total: item.total,
        persentase: item.total.persentaseTerhadap(dasarTotalKategori),
        jumlahTransaksi: item.count,
      }));

    const petaDompet = new Map<string, { nama: string; warna: string; total: NilaiUang; count: number }>();
    let dasarTotalDompet = NilaiUang.nol();
    for (const d of dompetTerpilih) {
      petaDompet.set(d.id, { nama: d.nama, warna: d.warna, total: NilaiUang.nol(), count: 0 });
    }
    for (const tx of daftarTransaksi) {
      if (tx.jenis === 'transfer') {
        continue;
      }
      const target = petaDompet.get(tx.idDompetAsal);
      if (target) {
        target.total = target.total.tambah(tx.nominal);
        target.count += 1;
        dasarTotalDompet = dasarTotalDompet.tambah(tx.nominal);
      }
    }
    const rincianDompet: RincianKelompokLaporan[] = Array.from(petaDompet.values()).map((item) => ({
      nama: item.nama,
      warna: item.warna,
      total: item.total,
      persentase: item.total.persentaseTerhadap(dasarTotalDompet),
      jumlahTransaksi: item.count,
    }));

    // Bangun seri grafik berdasarkan pengelompokan tanggal (per bulan jika tahunan, per tanggal jika pendek)
    const kelompokGrafik = new Map<string, { pemasukan: NilaiUang; pengeluaran: NilaiUang }>();
    const modeBulanan = selisihHari > 45;
    for (const tx of daftarTransaksi) {
      if (tx.jenis === 'transfer') {
        continue;
      }
      const kunci = modeBulanan ? tx.tanggal.slice(0, 7) : tx.tanggal.slice(5, 10);
      const entri = kelompokGrafik.get(kunci) ?? {
        pemasukan: NilaiUang.nol(),
        pengeluaran: NilaiUang.nol(),
      };
      if (tx.jenis === 'pemasukan') {
        entri.pemasukan = entri.pemasukan.tambah(tx.nominal);
      } else {
        entri.pengeluaran = entri.pengeluaran.tambah(tx.nominal);
      }
      kelompokGrafik.set(kunci, entri);
    }

    const seriGrafik: TitikArusKasPeriode[] = Array.from(kelompokGrafik.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([label, val]) => ({
        label,
        pemasukan: val.pemasukan.keAngkaUntukGrafik(),
        pengeluaran: val.pengeluaran.keAngkaUntukGrafik(),
      }));

    return {
      jenis: params.jenis,
      tanggalMulai: params.tanggalMulai,
      tanggalSelesai: params.tanggalSelesai,
      totalPemasukan: ringkasan.totalPemasukan,
      totalPengeluaran: ringkasan.totalPengeluaran,
      selisihBersih: ringkasan.selisih,
      saldoAkhirSeluruhDompet,
      perbandinganPemasukanPersen: hitungDeltaPersen(ringkasan.totalPemasukan, ringkasanSebelum.totalPemasukan),
      perbandinganPengeluaranPersen: hitungDeltaPersen(ringkasan.totalPengeluaran, ringkasanSebelum.totalPengeluaran),
      pemasukanPeriodeSebelumnya: ringkasanSebelum.totalPemasukan,
      pengeluaranPeriodeSebelumnya: ringkasanSebelum.totalPengeluaran,
      rincianKategori,
      rincianDompet,
      seriGrafik,
      daftarTransaksi,
    };
  }

  buatKontenCsv(laporan: HasilLaporanKeuangan): string {
    const baris: string[] = [
      'Tanggal,Waktu,Jenis,Kategori,Dompet Asal,Dompet Tujuan,Sumber/Penerima,Metode,Nominal (IDR),Catatan',
    ];
    const lolosCsv = (teks: string) => `"${(teks || '').replace(/"/g, '""')}"`;

    for (const tx of laporan.daftarTransaksi) {
      const pihak = tx.jenis === 'pemasukan' ? tx.sumberPemasukan : tx.penerima;
      baris.push(
        [
          tx.tanggal,
          tx.waktu,
          tx.jenis,
          lolosCsv(tx.namaKategoriTersimpan),
          lolosCsv(tx.namaDompetAsal || tx.idDompetAsal),
          lolosCsv(tx.namaDompetTujuan || ''),
          lolosCsv(pihak),
          lolosCsv(tx.metodePembayaran),
          tx.nominal.keStringDesimal(),
          lolosCsv(tx.catatan),
        ].join(','),
      );
    }

    return '\uFEFF' + baris.join('\n');
  }

  buatHtmlLaporanPdf(laporan: HasilLaporanKeuangan, namaPengguna: string): string {
    const barisHtml = laporan.daftarTransaksi
      .map(
        (tx) => `
        <tr>
          <td>${formatTanggalIndonesia(tx.tanggal, true)} ${tx.waktu}</td>
          <td>${tx.jenis.toUpperCase()}</td>
          <td>${tx.namaKategoriTersimpan}</td>
          <td>${tx.namaDompetAsal || tx.idDompetAsal}${tx.namaDompetTujuan ? ` -> ${tx.namaDompetTujuan}` : ''}</td>
          <td style="text-align:right;font-family:monospace;">${tx.nominal.keRupiah()}</td>
        </tr>`,
      )
      .join('');

    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: sans-serif; color: #16211E; padding: 24px; background: #fff; }
  h1 { color: #145340; margin-bottom: 4px; font-size: 20px; }
  .sub { color: #4D5B56; font-size: 12px; margin-bottom: 18px; }
  .ringkasan { display: flex; gap: 12px; margin-bottom: 20px; }
  .kotak { flex: 1; border: 1px solid #DFD8C8; padding: 10px 12px; border-radius: 8px; background: #F7F5EF; }
  .label { font-size: 11px; color: #4D5B56; }
  .nilai { font-size: 15px; font-weight: bold; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { background: #145340; color: #F7F5EF; text-align: left; padding: 8px; }
  td { border-bottom: 1px solid #EEEAE0; padding: 7px 8px; }
</style>
</head>
<body>
  <h1>Laporan Keuangan KasTera</h1>
  <div class="sub">Profil: ${namaPengguna} | Periode: ${formatTanggalIndonesia(laporan.tanggalMulai)} s/d ${formatTanggalIndonesia(laporan.tanggalSelesai)}</div>
  <div class="ringkasan">
    <div class="kotak"><div class="label">Total Pemasukan</div><div class="nilai">${laporan.totalPemasukan.keRupiah()}</div></div>
    <div class="kotak"><div class="label">Total Pengeluaran</div><div class="nilai">${laporan.totalPengeluaran.keRupiah()}</div></div>
    <div class="kotak"><div class="label">Selisih Bersih</div><div class="nilai">${laporan.selisihBersih.keRupiah()}</div></div>
    <div class="kotak"><div class="label">Saldo Akhir Dompet</div><div class="nilai">${laporan.saldoAkhirSeluruhDompet.keRupiah()}</div></div>
  </div>
  <table>
    <thead>
      <tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Dompet</th><th style="text-align:right;">Nominal</th></tr>
    </thead>
    <tbody>${barisHtml || '<tr><td colspan="5">Tidak ada transaksi pada periode ini.</td></tr>'}</tbody>
  </table>
</body>
</html>`;
  }

  async eksporLaporanPdf(laporan: HasilLaporanKeuangan, namaPengguna: string): Promise<string> {
    if (!this.layananEkspor) {
      throw new Error('Layanan ekspor laporan belum tersedia.');
    }
    return this.layananEkspor.eksporPdf({
      judulLaporan: 'Laporan Keuangan KasTera',
      htmlKonten: this.buatHtmlLaporanPdf(laporan, namaPengguna),
      namaBerkas: `Laporan_KasTera_${laporan.tanggalMulai}_${laporan.tanggalSelesai}.pdf`,
    });
  }

  async eksporLaporanCsv(laporan: HasilLaporanKeuangan): Promise<string> {
    if (!this.layananEkspor) {
      throw new Error('Layanan ekspor laporan belum tersedia.');
    }
    return this.layananEkspor.eksporCsv({
      kontenCsv: this.buatKontenCsv(laporan),
      namaBerkas: `Laporan_KasTera_${laporan.tanggalMulai}_${laporan.tanggalSelesai}.csv`,
    });
  }
}
