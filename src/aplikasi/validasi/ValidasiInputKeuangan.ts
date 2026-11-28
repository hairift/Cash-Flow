import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';

export class KesalahanValidasi extends Error {
  constructor(pesan: string) {
    super(pesan);
    this.name = 'KesalahanValidasi';
  }
}

export function validasiTeksWajib(nilai: string, namaBidang: string, panjangMaks = 120): string {
  const bersih = nilai.trim();
  if (!bersih) {
    throw new KesalahanValidasi(`${namaBidang} wajib diisi.`);
  }
  if (bersih.length > panjangMaks) {
    throw new KesalahanValidasi(`${namaBidang} maksimal ${panjangMaks} karakter.`);
  }
  return bersih;
}

export function validasiNominalPositif(nominalInput: string | NilaiUang, namaBidang = 'Nominal'): NilaiUang {
  let nilai: NilaiUang;
  try {
    nilai = nominalInput instanceof NilaiUang ? nominalInput : NilaiUang.dariInputRupiah(nominalInput);
  } catch {
    throw new KesalahanValidasi(`${namaBidang} harus berupa angka yang valid.`);
  }
  if (nilai.apakahNolAtauNegatif()) {
    throw new KesalahanValidasi(`${namaBidang} harus lebih besar dari nol.`);
  }
  return nilai;
}

export function validasiNominalNonNegatif(nominalInput: string | NilaiUang, namaBidang = 'Nominal'): NilaiUang {
  let nilai: NilaiUang;
  try {
    nilai = nominalInput instanceof NilaiUang ? nominalInput : NilaiUang.dariInputRupiah(nominalInput);
  } catch {
    throw new KesalahanValidasi(`${namaBidang} harus berupa angka yang valid.`);
  }
  if (nilai.apakahNegatif()) {
    throw new KesalahanValidasi(`${namaBidang} tidak boleh bernilai negatif.`);
  }
  return nilai;
}

export function validasiTanggalIso(tanggal: string, namaBidang = 'Tanggal'): string {
  const bersih = tanggal.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bersih)) {
    throw new KesalahanValidasi(`${namaBidang} harus berformat YYYY-MM-DD.`);
  }
  const [tahun, bulan, hari] = bersih.split('-').map(Number);
  const uji = new Date(tahun, bulan - 1, hari);
  if (uji.getFullYear() !== tahun || uji.getMonth() !== bulan - 1 || uji.getDate() !== hari) {
    throw new KesalahanValidasi(`${namaBidang} tidak valid pada kalender.`);
  }
  return bersih;
}

export function validasiWaktu(waktu: string): string {
  const bersih = waktu.trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(bersih)) {
    throw new KesalahanValidasi('Waktu harus berformat HH:mm (contoh 14:30).');
  }
  return bersih;
}

export function validasiKuantitasBulatPositif(kuantitas: number, namaBidang = 'Kuantitas'): number {
  if (!Number.isInteger(kuantitas) || kuantitas <= 0) {
    throw new KesalahanValidasi(`${namaBidang} harus berupa bilangan bulat lebih dari nol.`);
  }
  return kuantitas;
}
