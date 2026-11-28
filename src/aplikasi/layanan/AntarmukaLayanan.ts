import { ProfilPengguna } from '../../domain/entitas/EntitasKeuangan';

export interface ILayananNotifikasi {
  mintaIzinNotifikasi(): Promise<boolean>;
  sinkronkanPengingat(params: {
    profil: ProfilPengguna;
    jumlahUtangJatuhTempo: number;
    jumlahAnggaranPeringatan: number;
  }): Promise<void>;
  kirimPeringatanSegera(judul: string, isi: string): Promise<void>;
}

export interface ILayananEksporLaporan {
  eksporPdf(params: {
    judulLaporan: string;
    htmlKonten: string;
    namaBerkas: string;
  }): Promise<string>;
  eksporCsv(params: {
    kontenCsv: string;
    namaBerkas: string;
  }): Promise<string>;
}

export interface ILayananKeamanan {
  hitungSha256(teks: string): Promise<string>;
  simpanPin(pin: string): Promise<void>;
  verifikasiPin(pin: string): Promise<boolean>;
  hapusPin(): Promise<void>;
  apakahPinTersimpan(): Promise<boolean>;
}

export interface ILayananPenyimpananBerkas {
  simpanFotoBukti(uriSumber: string): Promise<string>;
  hapusFotoBukti(uriBerkas: string | null): Promise<void>;
  eksporDanBagikanJson(kontenJson: string, namaBerkas: string): Promise<string>;
  pilihDanBacaBerkasJson(): Promise<string | null>;
}
