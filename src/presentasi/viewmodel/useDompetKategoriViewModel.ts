import { useCallback, useEffect, useState } from 'react';
import { Dompet, Kategori, Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useDompetKategoriViewModel() {
  const { kontainer, profilAktif, stempelSegarkan, segarkanAplikasi } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [totalSaldo, setTotalSaldo] = useState<NilaiUang>(NilaiUang.nol());
  const [daftarKategori, setDaftarKategori] = useState<Kategori[]>([]);
  const [riwayatDompetTerpilih, setRiwayatDompetTerpilih] = useState<Transaksi[]>([]);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const [dmp, saldo, kat] = await Promise.all([
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
        kontainer.kasusDompetKategori.hitungTotalSaldo(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id),
      ]);
      setDaftarDompet(dmp);
      setTotalSaldo(saldo);
      setDaftarKategori(kat);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat dompet dan kategori.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  const muatRiwayatDompet = useCallback(
    async (idDompet: string) => {
      if (!kontainer || !profilAktif) {
        return;
      }
      const trx = await kontainer.kasusTransaksi.ambilDaftar(profilAktif.id, {
        idDompet,
        urutan: 'terbaru',
      });
      setRiwayatDompetTerpilih(trx);
    },
    [kontainer, profilAktif],
  );

  return {
    sedangMemuat,
    galat,
    daftarDompet,
    totalSaldo,
    daftarKategori,
    riwayatDompetTerpilih,
    muatRiwayatDompet,
    muatUlang: muat,
    segarkanSemua: segarkanAplikasi,
  };
}
