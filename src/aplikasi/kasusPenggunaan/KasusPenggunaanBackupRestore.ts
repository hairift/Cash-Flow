import { IRepositoriBackup } from '../../domain/repositori/AntarmukaRepositori';
import { ILayananKeamanan, ILayananPenyimpananBerkas } from '../layanan/AntarmukaLayanan';
import { KesalahanValidasi } from '../validasi/ValidasiInputKeuangan';

export const VERSI_SKEMA_BACKUP = '1.0.0';

export interface BerkasBackupKasTera {
  aplikasi: 'KasTera';
  skemaVersi: string;
  dibuatPada: string;
  checksumSha256: string;
  data: Record<string, unknown>;
}

const TABEL_WAJIB_BACKUP = [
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
];

export class KasusPenggunaanBackupRestore {
  constructor(
    private readonly repoBackup: IRepositoriBackup,
    private readonly layananKeamanan: ILayananKeamanan,
    private readonly layananBerkas?: ILayananPenyimpananBerkas,
  ) {}

  async buatJsonBackup(): Promise<{ jsonString: string; jumlahBaris: number }> {
    const data = await this.repoBackup.eksporSemuaData();
    const kanonik = JSON.stringify(data);
    const checksumSha256 = await this.layananKeamanan.hitungSha256(kanonik);

    const berkas: BerkasBackupKasTera = {
      aplikasi: 'KasTera',
      skemaVersi: VERSI_SKEMA_BACKUP,
      dibuatPada: new Date().toISOString(),
      checksumSha256,
      data,
    };

    let jumlahBaris = 0;
    for (const kunci of Object.keys(data)) {
      const isi = data[kunci];
      if (Array.isArray(isi)) {
        jumlahBaris += isi.length;
      }
    }

    return {
      jsonString: JSON.stringify(berkas, null, 2),
      jumlahBaris,
    };
  }

  async eksporDanBagikanBackup(): Promise<{ lokasiBerkas: string; jumlahBaris: number }> {
    if (!this.layananBerkas) {
      throw new Error('Layanan berkas belum tersedia.');
    }
    const { jsonString, jumlahBaris } = await this.buatJsonBackup();
    const stempel = new Date().toISOString().slice(0, 10);
    const lokasiBerkas = await this.layananBerkas.eksporDanBagikanJson(
      jsonString,
      `KasTera_Backup_${stempel}.json`,
    );
    return { lokasiBerkas, jumlahBaris };
  }

  async validasiJsonBackup(jsonMentah: string): Promise<BerkasBackupKasTera> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonMentah);
    } catch {
      throw new KesalahanValidasi('Berkas backup bukan JSON yang valid.');
    }

    if (!parsed || typeof parsed !== 'object') {
      throw new KesalahanValidasi('Struktur berkas backup tidak dikenali.');
    }

    const calon = parsed as Partial<BerkasBackupKasTera>;
    if (calon.aplikasi !== 'KasTera') {
      throw new KesalahanValidasi('Berkas backup bukan berasal dari aplikasi KasTera.');
    }
    if (calon.skemaVersi !== VERSI_SKEMA_BACKUP) {
      throw new KesalahanValidasi(
        `Versi skema backup (${calon.skemaVersi ?? 'tidak diketahui'}) tidak kompatibel dengan versi ${VERSI_SKEMA_BACKUP}.`,
      );
    }
    if (!calon.data || typeof calon.data !== 'object') {
      throw new KesalahanValidasi('Bagian data pada berkas backup kosong atau rusak.');
    }

    for (const tabel of TABEL_WAJIB_BACKUP) {
      if (!Array.isArray((calon.data as Record<string, unknown>)[tabel])) {
        throw new KesalahanValidasi(`Tabel wajib "${tabel}" tidak ditemukan di dalam berkas backup.`);
      }
    }

    const checksumAktual = await this.layananKeamanan.hitungSha256(JSON.stringify(calon.data));
    if (checksumAktual !== calon.checksumSha256) {
      throw new KesalahanValidasi('Checksum integritas backup tidak cocok. Berkas mungkin telah dimodifikasi atau korup.');
    }

    return calon as BerkasBackupKasTera;
  }

  async pulihkanDariJson(jsonMentah: string): Promise<{ jumlahTransaksiDipulihkan: number }> {
    const valid = await this.validasiJsonBackup(jsonMentah);
    await this.repoBackup.pulihkanSemuaDataAtomik(valid.data);
    const daftarTx = valid.data.transaksi as unknown[];
    return { jumlahTransaksiDipulihkan: daftarTx.length };
  }

  async pilihDanValidasiBerkasBackup(): Promise<{
    jsonMentah: string;
    ringkasan: { dibuatPada: string; jumlahProfil: number; jumlahDompet: number; jumlahTransaksi: number };
  } | null> {
    if (!this.layananBerkas) {
      throw new Error('Layanan berkas belum tersedia.');
    }
    const jsonMentah = await this.layananBerkas.pilihDanBacaBerkasJson();
    if (!jsonMentah) {
      return null;
    }
    const tervalidasi = await this.validasiJsonBackup(jsonMentah);
    return {
      jsonMentah,
      ringkasan: {
        dibuatPada: tervalidasi.dibuatPada,
        jumlahProfil: (tervalidasi.data.profil_pengguna as unknown[]).length,
        jumlahDompet: (tervalidasi.data.dompet as unknown[]).length,
        jumlahTransaksi: (tervalidasi.data.transaksi as unknown[]).length,
      },
    };
  }
}
