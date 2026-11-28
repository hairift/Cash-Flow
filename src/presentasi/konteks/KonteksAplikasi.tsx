import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ProfilPengguna } from '../../domain/entitas/EntitasKeuangan';
import { PeranPengguna } from '../../domain/entitas/TipeUmum';
import { bangunKontainerDependensi, KontainerDependensi } from '../../aplikasi/layanan/KontainerDependensi';
import { DriverExpoSqlite } from '../../infrastruktur/database/DriverExpoSqlite';
import {
  LayananEksporLaporanLokal,
  LayananKeamananPerangkat,
  LayananNotifikasiLokal,
  LayananPenyimpananBerkasLokal,
} from '../../infrastruktur/layanan/LayananPerangkatLokal';
import { TEMA_GELAP_DAISY, TEMA_TERANG_DAISY, TokenTemaDaisy } from '../tema/temaDaisy';

interface NilaiKonteksAplikasi {
  sedangInisialisasi: boolean;
  galatInisialisasi: string | null;
  kontainer: KontainerDependensi | null;
  profilAktif: ProfilPengguna | null;
  daftarProfil: ProfilPengguna[];
  tema: TokenTemaDaisy;
  pinTerkunci: boolean;
  stempelSegarkan: number;
  segarkanAplikasi: () => Promise<void>;
  selesaikanOnboarding: (params: {
    namaPengguna: string;
    peran: PeranPengguna;
    muatContohSimulasi: boolean;
  }) => Promise<void>;
  gantiProfilAktif: (idProfil: string) => Promise<void>;
  perbaruiProfilAktif: (pembaruan: Partial<ProfilPengguna>) => Promise<void>;
  bukaKunciPin: () => void;
}

const KonteksAplikasi = createContext<NilaiKonteksAplikasi | undefined>(undefined);

export const PenyediaKonteksAplikasi: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sedangInisialisasi, setSedangInisialisasi] = useState(true);
  const [galatInisialisasi, setGalatInisialisasi] = useState<string | null>(null);
  const [kontainer, setKontainer] = useState<KontainerDependensi | null>(null);
  const [profilAktif, setProfilAktif] = useState<ProfilPengguna | null>(null);
  const [daftarProfil, setDaftarProfil] = useState<ProfilPengguna[]>([]);
  const [pinTerkunci, setPinTerkunci] = useState(false);
  const [stempelSegarkan, setStempelSegarkan] = useState(0);

  const muatProfil = useCallback(async (k: KontainerDependensi, cekPin: boolean) => {
    const [aktif, semua] = await Promise.all([
      k.kasusProfilDanBeranda.ambilProfilAktif(),
      k.kasusProfilDanBeranda.ambilSemuaProfil(),
    ]);
    setProfilAktif(aktif);
    setDaftarProfil(semua);
    if (cekPin && aktif?.pinAktif) {
      const adaPin = await k.layananKeamanan.apakahPinTersimpan();
      setPinTerkunci(adaPin);
    }
  }, []);

  const inisialisasi = useCallback(async () => {
    try {
      setSedangInisialisasi(true);
      setGalatInisialisasi(null);
      const baru = await bangunKontainerDependensi({
        driver: new DriverExpoSqlite('kastera_keuangan.db'),
        layananKeamanan: new LayananKeamananPerangkat(),
        layananNotifikasi: new LayananNotifikasiLokal(),
        layananEkspor: new LayananEksporLaporanLokal(),
        layananBerkas: new LayananPenyimpananBerkasLokal(),
      });
      setKontainer(baru);
      await muatProfil(baru, true);
    } catch (err) {
      setGalatInisialisasi(
        err instanceof Error ? err.message : 'Gagal membuka basis data lokal.',
      );
    } finally {
      setSedangInisialisasi(false);
    }
  }, [muatProfil]);

  useEffect(() => {
    inisialisasi();
  }, [inisialisasi]);

  const segarkanAplikasi = useCallback(async () => {
    if (!kontainer) {
      await inisialisasi();
      return;
    }
    await muatProfil(kontainer, false);
    setStempelSegarkan((s) => s + 1);
  }, [kontainer, inisialisasi, muatProfil]);

  const selesaikanOnboarding = useCallback(
    async (params: {
      namaPengguna: string;
      peran: PeranPengguna;
      muatContohSimulasi: boolean;
    }) => {
      if (!kontainer) {
        return;
      }
      await kontainer.kasusProfilDanBeranda.buatProfilOnboarding(params);
      await muatProfil(kontainer, false);
      setStempelSegarkan((s) => s + 1);
    },
    [kontainer, muatProfil],
  );

  const gantiProfilAktif = useCallback(
    async (idProfil: string) => {
      if (!kontainer) {
        return;
      }
      await kontainer.kasusProfilDanBeranda.gantiProfilAktif(idProfil);
      await muatProfil(kontainer, false);
      setStempelSegarkan((s) => s + 1);
    },
    [kontainer, muatProfil],
  );

  const perbaruiProfilAktif = useCallback(
    async (pembaruan: Partial<ProfilPengguna>) => {
      if (!kontainer || !profilAktif) {
        return;
      }
      const terbaru = await kontainer.kasusProfilDanBeranda.perbaruiPengaturanProfil(
        profilAktif,
        pembaruan,
      );
      setProfilAktif(terbaru);
      const semua = await kontainer.kasusProfilDanBeranda.ambilSemuaProfil();
      setDaftarProfil(semua);
      setStempelSegarkan((s) => s + 1);
    },
    [kontainer, profilAktif],
  );

  const bukaKunciPin = useCallback(() => {
    setPinTerkunci(false);
  }, []);

  const tema = useMemo(
    () => (profilAktif?.tema === 'gelap' ? TEMA_GELAP_DAISY : TEMA_TERANG_DAISY),
    [profilAktif?.tema],
  );

  const nilai = useMemo<NilaiKonteksAplikasi>(
    () => ({
      sedangInisialisasi,
      galatInisialisasi,
      kontainer,
      profilAktif,
      daftarProfil,
      tema,
      pinTerkunci,
      stempelSegarkan,
      segarkanAplikasi,
      selesaikanOnboarding,
      gantiProfilAktif,
      perbaruiProfilAktif,
      bukaKunciPin,
    }),
    [
      sedangInisialisasi,
      galatInisialisasi,
      kontainer,
      profilAktif,
      daftarProfil,
      tema,
      pinTerkunci,
      stempelSegarkan,
      segarkanAplikasi,
      selesaikanOnboarding,
      gantiProfilAktif,
      perbaruiProfilAktif,
      bukaKunciPin,
    ],
  );

  return <KonteksAplikasi.Provider value={nilai}>{children}</KonteksAplikasi.Provider>;
};

export function useAplikasi() {
  const ctx = useContext(KonteksAplikasi);
  if (!ctx) {
    throw new Error('useAplikasi harus dipakai di dalam PenyediaKonteksAplikasi.');
  }
  return ctx;
}
