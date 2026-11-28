import { useCallback, useEffect, useState } from 'react';
import {
  HasilLaporanKeuangan,
  JenisLaporanKeuangan,
} from '../../aplikasi/kasusPenggunaan/KasusPenggunaanLaporan';
import {
  ambilRentangBulan,
  ambilRentangMingguIni,
  ambilTanggalHariIni,
} from '../../aplikasi/alat/FormatTanggalIndonesia';
import { Dompet, Kategori } from '../../domain/entitas/EntitasKeuangan';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useLaporanViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const sekarang = new Date();
  const bulanAwal = ambilRentangBulan(sekarang.getMonth() + 1, sekarang.getFullYear());

  const [jenis, setJenis] = useState<JenisLaporanKeuangan>('bulanan');
  const [tanggalMulai, setTanggalMulai] = useState(bulanAwal.mulai);
  const [tanggalSelesai, setTanggalSelesai] = useState(bulanAwal.selesai);
  const [idKategori, setIdKategori] = useState('');
  const [idDompet, setIdDompet] = useState('');
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [hasil, setHasil] = useState<HasilLaporanKeuangan | null>(null);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [daftarKategori, setDaftarKategori] = useState<Kategori[]>([]);

  const pilihJenisCepat = useCallback((jenisBaru: JenisLaporanKeuangan) => {
    setJenis(jenisBaru);
    const hariIni = ambilTanggalHariIni();
    const skg = new Date();
    if (jenisBaru === 'harian') {
      setTanggalMulai(hariIni);
      setTanggalSelesai(hariIni);
    } else if (jenisBaru === 'mingguan') {
      const m = ambilRentangMingguIni(skg);
      setTanggalMulai(m.mulai);
      setTanggalSelesai(m.selesai);
    } else if (jenisBaru === 'tahunan') {
      setTanggalMulai(`${skg.getFullYear()}-01-01`);
      setTanggalSelesai(`${skg.getFullYear()}-12-31`);
    } else {
      const b = ambilRentangBulan(skg.getMonth() + 1, skg.getFullYear());
      setTanggalMulai(b.mulai);
      setTanggalSelesai(b.selesai);
    }
  }, []);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const [laporan, dompet, kategori] = await Promise.all([
        kontainer.kasusLaporan.buatLaporan({
          idProfil: profilAktif.id,
          jenis,
          tanggalMulai,
          tanggalSelesai,
          idKategori: idKategori || undefined,
          idDompet: idDompet || undefined,
        }),
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id),
      ]);
      setHasil(laporan);
      setDaftarDompet(dompet);
      setDaftarKategori(kategori);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal menyusun laporan keuangan.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif, jenis, tanggalMulai, tanggalSelesai, idKategori, idDompet]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  return {
    jenis,
    pilihJenisCepat,
    tanggalMulai,
    setTanggalMulai,
    tanggalSelesai,
    setTanggalSelesai,
    idKategori,
    setIdKategori,
    idDompet,
    setIdDompet,
    sedangMemuat,
    galat,
    hasil,
    daftarDompet,
    daftarKategori,
    muatUlang: muat,
  };
}
