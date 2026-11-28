let penghitungId = 0;

export function buatIdUnik(awalan: string): string {
  penghitungId = (penghitungId + 1) % 100000;
  const waktu = Date.now().toString(36);
  const acak = Math.random().toString(36).substring(2, 8);
  return `${awalan}_${waktu}_${penghitungId.toString(36)}_${acak}`;
}

const NAMA_BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const NAMA_BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatTanggalIndonesia(tanggalIso: string, singkat = false): string {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})/.exec(tanggalIso);
  if (!cocok) {
    return tanggalIso;
  }
  const tahun = Number(cocok[1]);
  const bulanIdx = Number(cocok[2]) - 1;
  const hari = Number(cocok[3]);
  const daftarBulan = singkat ? NAMA_BULAN_SINGKAT : NAMA_BULAN_INDO;
  const namaBulan = daftarBulan[bulanIdx] ?? '';
  return `${hari} ${namaBulan} ${tahun}`;
}

export function namaBulanIndonesia(bulan1Sampai12: number, singkat = false): string {
  const daftar = singkat ? NAMA_BULAN_SINGKAT : NAMA_BULAN_INDO;
  return daftar[bulan1Sampai12 - 1] ?? '';
}

export function ambilTanggalHariIni(): string {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, '0');
  const hari = String(sekarang.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${hari}`;
}

export function ambilWaktuSekarang(): string {
  const sekarang = new Date();
  const jam = String(sekarang.getHours()).padStart(2, '0');
  const menit = String(sekarang.getMinutes()).padStart(2, '0');
  return `${jam}:${menit}`;
}

export function ambilRentangBulan(bulan: number, tahun: number): { mulai: string; selesai: string } {
  const bulanStr = String(bulan).padStart(2, '0');
  const hariTerakhir = new Date(tahun, bulan, 0).getDate();
  return {
    mulai: `${tahun}-${bulanStr}-01`,
    selesai: `${tahun}-${bulanStr}-${String(hariTerakhir).padStart(2, '0')}`,
  };
}

export function ambilRentangMingguIni(referensi = new Date()): { mulai: string; selesai: string } {
  const salinan = new Date(referensi.getFullYear(), referensi.getMonth(), referensi.getDate());
  const hariKe = salinan.getDay();
  const geserKeSenin = hariKe === 0 ? -6 : 1 - hariKe;
  const senin = new Date(salinan);
  senin.setDate(salinan.getDate() + geserKeSenin);
  const minggu = new Date(senin);
  minggu.setDate(senin.getDate() + 6);

  const format = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return { mulai: format(senin), selesai: format(minggu) };
}

export function tambahHariKeTanggal(tanggalIso: string, jumlahHari: number): string {
  const [t, b, h] = tanggalIso.split('-').map(Number);
  const d = new Date(t, b - 1, h + jumlahHari);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function tambahBulanKeTanggal(tanggalIso: string, jumlahBulan: number): string {
  const [t, b, h] = tanggalIso.split('-').map(Number);
  const d = new Date(t, b - 1 + jumlahBulan, h);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
