import { useCallback, useEffect, useState } from 'react';
import { RingkasanBeranda } from '../../aplikasi/kasusPenggunaan/KasusPenggunaanProfilDanBeranda';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useBerandaViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [data, setData] = useState<RingkasanBeranda | null>(null);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const hasil = await kontainer.kasusProfilDanBeranda.muatDataBeranda(profilAktif);
      setData(hasil);

      // Sinkronkan notifikasi lokal secara halus tanpa memblokir tampilan
      const jumlahUtang = hasil.utangJatuhTempoDekat.filter(
        (u) => u.tanggalJatuhTempo <= new Date().toISOString().slice(0, 10),
      ).length;
      const jumlahAnggaran = hasil.ringkasanAnggaran.filter((a) => a.status !== 'aman').length;
      kontainer.layananNotifikasi?.sinkronkanPengingat({
        profil: profilAktif,
        jumlahUtangJatuhTempo: jumlahUtang,
        jumlahAnggaranPeringatan: jumlahAnggaran,
      });
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat ringkasan beranda.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  return { sedangMemuat, galat, data, muatUlang: muat };
}
