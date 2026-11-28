import { IDriverSqlite, inisialisasiDanMigrasiDatabase } from '../../infrastruktur/database/KoneksiDatabase';
import { isiDataAwalBerdasarkanPeran } from '../../infrastruktur/database/DataAwalPeran';
import {
  RepositoriKategoriSqlite,
  RepositoriDompetSqlite,
  RepositoriProfilSqlite,
  RepositoriTransaksiSqlite,
} from '../../infrastruktur/repositori/RepositoriSqliteBagian1';
import {
  RepositoriAnggaranSqlite,
  RepositoriBackupSqlite,
  RepositoriFiturTambahanSqlite,
  RepositoriUmkmSqlite,
  RepositoriUtangPiutangSqlite,
} from '../../infrastruktur/repositori/RepositoriSqliteBagian2';
import {
  ILayananEksporLaporan,
  ILayananKeamanan,
  ILayananNotifikasi,
  ILayananPenyimpananBerkas,
} from './AntarmukaLayanan';
import { KasusPenggunaanAnggaran } from '../kasusPenggunaan/KasusPenggunaanAnggaran';
import { KasusPenggunaanBackupRestore } from '../kasusPenggunaan/KasusPenggunaanBackupRestore';
import { KasusPenggunaanDompetDanKategori } from '../kasusPenggunaan/KasusPenggunaanDompetDanKategori';
import { KasusPenggunaanFiturTambahan } from '../kasusPenggunaan/KasusPenggunaanFiturTambahan';
import { KasusPenggunaanLaporan } from '../kasusPenggunaan/KasusPenggunaanLaporan';
import { KasusPenggunaanProfilDanBeranda } from '../kasusPenggunaan/KasusPenggunaanProfilDanBeranda';
import { KasusPenggunaanTransaksi } from '../kasusPenggunaan/KasusPenggunaanTransaksi';
import { KasusPenggunaanUmkm } from '../kasusPenggunaan/KasusPenggunaanUmkm';
import { KasusPenggunaanUtangPiutang } from '../kasusPenggunaan/KasusPenggunaanUtangPiutang';

export interface KontainerDependensi {
  repoProfil: RepositoriProfilSqlite;
  repoDompet: RepositoriDompetSqlite;
  repoKategori: RepositoriKategoriSqlite;
  repoTransaksi: RepositoriTransaksiSqlite;
  repoAnggaran: RepositoriAnggaranSqlite;
  repoUtang: RepositoriUtangPiutangSqlite;
  repoUmkm: RepositoriUmkmSqlite;
  repoTambahan: RepositoriFiturTambahanSqlite;
  repoBackup: RepositoriBackupSqlite;
  layananKeamanan: ILayananKeamanan;
  layananNotifikasi?: ILayananNotifikasi;
  layananEkspor?: ILayananEksporLaporan;
  layananBerkas?: ILayananPenyimpananBerkas;
  kasusProfilDanBeranda: KasusPenggunaanProfilDanBeranda;
  kasusTransaksi: KasusPenggunaanTransaksi;
  kasusDompetKategori: KasusPenggunaanDompetDanKategori;
  kasusAnggaran: KasusPenggunaanAnggaran;
  kasusUtangPiutang: KasusPenggunaanUtangPiutang;
  kasusLaporan: KasusPenggunaanLaporan;
  kasusUmkm: KasusPenggunaanUmkm;
  kasusBackupRestore: KasusPenggunaanBackupRestore;
  kasusFiturTambahan: KasusPenggunaanFiturTambahan;
}

export async function bangunKontainerDependensi(params: {
  driver: IDriverSqlite;
  layananKeamanan: ILayananKeamanan;
  layananNotifikasi?: ILayananNotifikasi;
  layananEkspor?: ILayananEksporLaporan;
  layananBerkas?: ILayananPenyimpananBerkas;
}): Promise<KontainerDependensi> {
  await inisialisasiDanMigrasiDatabase(params.driver);

  const repoProfil = new RepositoriProfilSqlite(params.driver);
  const repoDompet = new RepositoriDompetSqlite(params.driver);
  const repoKategori = new RepositoriKategoriSqlite(params.driver);
  const repoTransaksi = new RepositoriTransaksiSqlite(params.driver);
  const repoAnggaran = new RepositoriAnggaranSqlite(params.driver);
  const repoUtang = new RepositoriUtangPiutangSqlite(params.driver);
  const repoUmkm = new RepositoriUmkmSqlite(params.driver);
  const repoTambahan = new RepositoriFiturTambahanSqlite(params.driver);
  const repoBackup = new RepositoriBackupSqlite(params.driver);

  const kasusProfilDanBeranda = new KasusPenggunaanProfilDanBeranda(
    repoProfil,
    repoDompet,
    repoKategori,
    repoTransaksi,
    repoAnggaran,
    repoUtang,
    repoUmkm,
    async (profil, muatContoh = false) => {
      await isiDataAwalBerdasarkanPeran({
        profil,
        muatContohSimulasi: muatContoh,
        repoDompet,
        repoKategori,
        repoTransaksi,
        repoAnggaran,
        repoUtang,
        repoUmkm,
        repoTambahan,
      });
    },
  );

  return {
    repoProfil,
    repoDompet,
    repoKategori,
    repoTransaksi,
    repoAnggaran,
    repoUtang,
    repoUmkm,
    repoTambahan,
    repoBackup,
    layananKeamanan: params.layananKeamanan,
    layananNotifikasi: params.layananNotifikasi,
    layananEkspor: params.layananEkspor,
    layananBerkas: params.layananBerkas,
    kasusProfilDanBeranda,
    kasusTransaksi: new KasusPenggunaanTransaksi(
      repoTransaksi,
      repoDompet,
      repoKategori,
      params.layananBerkas,
    ),
    kasusDompetKategori: new KasusPenggunaanDompetDanKategori(repoDompet, repoKategori),
    kasusAnggaran: new KasusPenggunaanAnggaran(repoAnggaran, repoKategori),
    kasusUtangPiutang: new KasusPenggunaanUtangPiutang(repoUtang, repoDompet),
    kasusLaporan: new KasusPenggunaanLaporan(repoTransaksi, repoDompet, params.layananEkspor),
    kasusUmkm: new KasusPenggunaanUmkm(repoUmkm, repoTransaksi, repoDompet),
    kasusBackupRestore: new KasusPenggunaanBackupRestore(
      repoBackup,
      params.layananKeamanan,
      params.layananBerkas,
    ),
    kasusFiturTambahan: new KasusPenggunaanFiturTambahan(
      repoTambahan,
      repoDompet,
      repoKategori,
      repoTransaksi,
    ),
  };
}
