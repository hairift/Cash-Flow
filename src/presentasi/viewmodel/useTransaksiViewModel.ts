import { useCallback, useEffect, useState } from 'react';
import { Dompet, Kategori, Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { PengurutanTransaksi } from '../../domain/entitas/TipeUmum';
import { FilterTransaksi } from '../../domain/repositori/AntarmukaRepositori';
import { useAplikasi } from '../konteks/KonteksAplikasi';

export function useTransaksiViewModel() {
  const { kontainer, profilAktif, stempelSegarkan } = useAplikasi();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [daftarTransaksi, setDaftarTransaksi] = useState<Transaksi[]>([]);
  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [daftarKategori, setDaftarKategori] = useState<Kategori[]>([]);

  const [kataKunci, setKataKunci] = useState('');
  const [jenisFilter, setJenisFilter] = useState<'semua' | 'pemasukan' | 'pengeluaran' | 'transfer'>('semua');
  const [idDompetFilter, setIdDompetFilter] = useState<string>('');
  const [idKategoriFilter, setIdKategoriFilter] = useState<string>('');
  const [tanggalMulai, setTanggalMulai] = useState<string>('');
  const [tanggalSelesai, setTanggalSelesai] = useState<string>('');
  const [urutan, setUrutan] = useState<PengurutanTransaksi>('terbaru');

  const muat = useCallback(async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const filter: FilterTransaksi = {
        kataKunci: kataKunci || undefined,
        jenis: jenisFilter,
        idDompet: idDompetFilter || undefined,
        idKategori: idKategoriFilter || undefined,
        tanggalMulai: tanggalMulai || undefined,
        tanggalSelesai: tanggalSelesai || undefined,
        urutan,
      };
      const [trx, dmp, kat] = await Promise.all([
        kontainer.kasusTransaksi.ambilDaftar(profilAktif.id, filter),
        kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
        kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id),
      ]);
      setDaftarTransaksi(trx);
      setDaftarDompet(dmp);
      setDaftarKategori(kat);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat daftar transaksi.');
    } finally {
      setSedangMemuat(false);
    }
  }, [
    kontainer,
    profilAktif,
    kataKunci,
    jenisFilter,
    idDompetFilter,
    idKategoriFilter,
    tanggalMulai,
    tanggalSelesai,
    urutan,
  ]);

  useEffect(() => {
    muat();
  }, [muat, stempelSegarkan]);

  const aturUlangFilter = useCallback(() => {
    setKataKunci('');
    setJenisFilter('semua');
    setIdDompetFilter('');
    setIdKategoriFilter('');
    setTanggalMulai('');
    setTanggalSelesai('');
    setUrutan('terbaru');
  }, []);

  return {
    sedangMemuat,
    galat,
    daftarTransaksi,
    daftarDompet,
    daftarKategori,
    kataKunci,
    setKataKunci,
    jenisFilter,
    setJenisFilter,
    idDompetFilter,
    setIdDompetFilter,
    idKategoriFilter,
    setIdKategoriFilter,
    tanggalMulai,
    setTanggalMulai,
    tanggalSelesai,
    setTanggalSelesai,
    urutan,
    setUrutan,
    aturUlangFilter,
    muatUlang: muat,
  };
}
