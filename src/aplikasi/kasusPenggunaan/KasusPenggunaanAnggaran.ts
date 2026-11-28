import { evaluasiStatusAnggaran } from '../../domain/aturanBisnis/AturanKeuangan';
import { Anggaran, RiwayatAnggaran } from '../../domain/entitas/EntitasKeuangan';
import { PeriodeAnggaran } from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import { IRepositoriAnggaran, IRepositoriKategori } from '../../domain/repositori/AntarmukaRepositori';
import { ambilRentangBulan, ambilRentangMingguIni, buatIdUnik } from '../alat/FormatTanggalIndonesia';
import { KesalahanValidasi, validasiNominalPositif, validasiTeksWajib } from '../validasi/ValidasiInputKeuangan';

export class KasusPenggunaanAnggaran {
  constructor(
    private readonly repoAnggaran: IRepositoriAnggaran,
    private readonly repoKategori: IRepositoriKategori,
  ) {}

  async ambilDaftarAnggaran(idProfil: string, bulan: number, tahun: number): Promise<Anggaran[]> {
    const daftarMentah = await this.repoAnggaran.ambilBerdasarkanPeriode(idProfil, bulan, tahun);
    const hasil: Anggaran[] = [];

    for (const item of daftarMentah) {
      const rentang =
        item.periode === 'mingguan'
          ? ambilRentangMingguIni()
          : ambilRentangBulan(item.bulan, item.tahun);

      const terpakaiStr = await this.repoAnggaran.hitungTerpakai(
        idProfil,
        item.periode,
        item.idKategori,
        item.apakahAnggaranUsaha,
        rentang.mulai,
        rentang.selesai,
      );
      const terpakaiNominal = NilaiUang.dariString(terpakaiStr);
      const evaluasi = evaluasiStatusAnggaran(item.batasNominal, terpakaiNominal);

      hasil.push({
        ...item,
        terpakaiNominal,
        persentaseTerpakai: evaluasi.persentase,
        status: evaluasi.status,
      });
    }

    return hasil;
  }

  async simpanAnggaran(params: {
    id?: string;
    idProfil: string;
    nama: string;
    periode: PeriodeAnggaran;
    idKategori: string | null;
    batasNominalInput: string;
    apakahAnggaranUsaha: boolean;
    bulan: number;
    tahun: number;
    mingguKe?: number | null;
  }): Promise<Anggaran> {
    const nama = validasiTeksWajib(params.nama, 'Nama anggaran', 80);
    const batasNominal = validasiNominalPositif(params.batasNominalInput, 'Batas anggaran');

    let namaKategori = 'Semua Kategori Pengeluaran';
    if (params.idKategori) {
      const kat = await this.repoKategori.ambilBerdasarkanId(params.idKategori);
      if (!kat) {
        throw new KesalahanValidasi('Kategori anggaran tidak ditemukan.');
      }
      if (kat.jenis !== 'pengeluaran') {
        throw new KesalahanValidasi('Anggaran hanya dapat ditautkan ke kategori pengeluaran.');
      }
      namaKategori = kat.nama;
    }

    const sekarangIso = new Date().toISOString();
    const entitas: Anggaran = {
      id: params.id ?? buatIdUnik('ang'),
      idProfil: params.idProfil,
      nama,
      periode: params.periode,
      idKategori: params.idKategori,
      namaKategori,
      batasNominal,
      terpakaiNominal: NilaiUang.nol(),
      persentaseTerpakai: 0,
      status: 'aman',
      apakahAnggaranUsaha: params.apakahAnggaranUsaha || params.periode === 'usaha',
      bulan: params.bulan,
      tahun: params.tahun,
      mingguKe: params.mingguKe ?? null,
      aktif: true,
      dibuatPada: sekarangIso,
    };

    if (params.id) {
      await this.repoAnggaran.perbarui(entitas);
    } else {
      await this.repoAnggaran.simpan(entitas);
    }
    return entitas;
  }

  async hapusAnggaran(idAnggaran: string): Promise<void> {
    await this.repoAnggaran.hapus(idAnggaran);
  }

  async ambilRiwayatAnggaran(idProfil: string): Promise<RiwayatAnggaran[]> {
    return this.repoAnggaran.ambilRiwayat(idProfil);
  }
}
