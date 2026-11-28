import { useCallback, useEffect, useState } from 'react';
import {
  AsetPengguna,
  CatatanKeuangan,
  CicilanUtangPiutang,
  Dompet,
  Kategori,
  LaporanLabaRugiUmkm,
  PembelianUmkm,
  PenjualanUmkm,
  ProdukUmkm,
  TargetTabungan,
  TransaksiBerulang,
  UtangPiutang,
} from '../../domain/entitas/EntitasKeuangan';
import { ambilRentangBulan } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useUtangPiutangViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [daftar, setDaftar] = useState<UtangPiutang[]>([]);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [cicilanTerpilih, setCicilanTerpilih] = useState<CicilanUtangPiutang[]>([]);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const [utang, dompet] = await Promise.all([
        kontainer.kasusUtangPiutang.ambilSemua(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
      ]);
      setDaftar(utang);
      setDaftarDompet(dompet);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat utang dan piutang.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  const muatCicilan = useCallback(
    async (idUtangPiutang: string) => {
      if (!kontainer) {
        return;
      }
      const hasil = await kontainer.kasusUtangPiutang.ambilRiwayatCicilan(idUtangPiutang);
      setCicilanTerpilih(hasil);
    },
    [kontainer],
  );

  return {
    sedangMemuat,
    galat,
    daftar,
    daftarDompet,
    cicilanTerpilih,
    muatCicilan,
    muatUlang: muat,
  };
}

export function useUmkmViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [daftarProduk, setDaftarProduk] = useState<ProdukUmkm[]>([]);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [labaRugi, setLabaRugi] = useState<LaporanLabaRugiUmkm | null>(null);
  const [riwayatPenjualan, setRiwayatPenjualan] = useState<PenjualanUmkm[]>([]);
  const [riwayatPembelian, setRiwayatPembelian] = useState<PembelianUmkm[]>([]);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const skg = new Date();
      const rentang = ambilRentangBulan(skg.getMonth() + 1, skg.getFullYear());
      const [produk, dompet, ringkasan] = await Promise.all([
        kontainer.kasusUmkm.ambilDaftarProduk(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
        kontainer.kasusUmkm.ambilRingkasanUmkm(profilAktif.id, rentang.mulai, rentang.selesai),
      ]);
      setDaftarProduk(produk);
      setDaftarDompet(dompet);
      setLabaRugi(ringkasan.labaRugi);
      setRiwayatPenjualan(ringkasan.riwayatPenjualan);
      setRiwayatPembelian(ringkasan.riwayatPembelian);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat data modul UMKM.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  return {
    sedangMemuat,
    galat,
    daftarProduk,
    daftarDompet,
    labaRugi,
    riwayatPenjualan,
    riwayatPembelian,
    muatUlang: muat,
  };
}

export function useFiturTambahanViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [targetTabungan, setTargetTabungan] = useState<TargetTabungan[]>([]);
  const [daftarAset, setDaftarAset] = useState<AsetPengguna[]>([]);
  const [transaksiBerulang, setTransaksiBerulang] = useState<TransaksiBerulang[]>([]);
  const [catatanKeuangan, setCatatanKeuangan] = useState<CatatanKeuangan[]>([]);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [daftarKategori, setDaftarKategori] = useState<Kategori[]>([]);

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const [tambahan, dompet, kategori] = await Promise.all([
        kontainer.kasusFiturTambahan.ambilSemuaFiturTambahan(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id),
      ]);
      setTargetTabungan(tambahan.targetTabungan);
      setDaftarAset(tambahan.daftarAset);
      setTransaksiBerulang(tambahan.transaksiBerulang);
      setCatatanKeuangan(tambahan.catatanKeuangan);
      setDaftarDompet(dompet);
      setDaftarKategori(kategori);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat fitur tambahan.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, profilAktif]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  return {
    sedangMemuat,
    galat,
    targetTabungan,
    daftarAset,
    transaksiBerulang,
    catatanKeuangan,
    daftarDompet,
    daftarKategori,
    muatUlang: muat,
  };
}
