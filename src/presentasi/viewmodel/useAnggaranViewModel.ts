import { useCallback, useEffect, useState } from 'react';
import { Anggaran, Kategori, RiwayatAnggaran } from '../../domain/entitas/EntitasKeuangan';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useAnggaranViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const sekarang = new Date();
  const [bulan, setBulan] = useState(sekarang.getMonth() + 1);
  const [tahun, setTahun] = useState(sekarang.getFullYear());
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [daftarAnggaran, setDaftarAnggaran] = useState<Anggaran[]>([]);
  const [riwayatAnggaran, setRiwayatAnggaran] = useState<RiwayatAnggaran[]>([]);
  const [kategoriPengeluaran, setKategoriPengeluaran] = useState<Kategori[]>([]);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const [anggaran, riwayat, kategori] = await Promise.all([
        kontainer.kasusAnggaran.ambilDaftarAnggaran(profilAktif.id, bulan, tahun),
        kontainer.kasusAnggaran.ambilRiwayatAnggaran(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id, 'pengeluaran'),
      ]);
      setDaftarAnggaran(anggaran);
      setRiwayatAnggaran(riwayat);
      setKategoriPengeluaran(kategori);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat data anggaran.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif, bulan, tahun]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  const geserBulan = useCallback((arah: -1 | 1) => {
    setBulan((b) => {
      const baru = b + arah;
      if (baru < 1) {
        setTahun((t) => t - 1);
        return 12;
      }
      if (baru > 12) {
        setTahun((t) => t + 1);
        return 1;
      }
      return baru;
    });
  }, []);

  return {
    bulan,
    tahun,
    geserBulan,
    sedangMemuat,
    galat,
    daftarAnggaran,
    riwayatAnggaran,
    kategoriPengeluaran,
    muatUlang: muat,
  };
}
