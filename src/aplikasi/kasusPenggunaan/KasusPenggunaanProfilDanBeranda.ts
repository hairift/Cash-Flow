import {
  evaluasiKondisiKeuangan,
  hitungRingkasanArusKas,
  InfoKondisiKeuangan,
} from '../../domain/aturanBisnis/AturanKeuangan';
import {
  Anggaran,
  Dompet,
  Kategori,
  ProdukUmkm,
  ProfilPengguna,
  Transaksi,
  UtangPiutang,
} from '../../domain/entitas/EntitasKeuangan';
import {
  DAFTAR_PERAN_PENGGUNA,
  JenisPenggunaan,
  PeranPengguna,
  TemaAplikasi,
} from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  IRepositoriAnggaran,
  IRepositoriDompet,
  IRepositoriKategori,
  IRepositoriProfil,
  IRepositoriTransaksi,
  IRepositoriUmkm,
  IRepositoriUtangPiutang,
} from '../../domain/repositori/AntarmukaRepositori';
import {
  ambilRentangBulan,
  ambilTanggalHariIni,
  buatIdUnik,
} from '../alat/FormatTanggalIndonesia';
import { validasiTeksWajib } from '../validasi/ValidasiInputKeuangan';

export interface RingkasanBeranda {
  profil: ProfilPengguna;
  totalSaldo: NilaiUang;
  pemasukanBulanIni: NilaiUang;
  pengeluaranBulanIni: NilaiUang;
  selisihBulanIni: NilaiUang;
  daftarDompet: Dompet[];
  transaksiTerbaru: Transaksi[];
  ringkasanAnggaran: Anggaran[];
  kondisiKeuangan: InfoKondisiKeuangan;
  utangJatuhTempoDekat: UtangPiutang[];
  seriArusKasHarian: { label: string; pemasukan: number; pengeluaran: number }[];
  ringkasanOtomatis: string[];
}

export class KasusPenggunaanProfilDanBeranda {
  constructor(
    private readonly repoProfil: IRepositoriProfil,
    private readonly repoDompet: IRepositoriDompet,
    private readonly repoKategori: IRepositoriKategori,
    private readonly repoTransaksi: IRepositoriTransaksi,
    private readonly repoAnggaran: IRepositoriAnggaran,
    private readonly repoUtang: IRepositoriUtangPiutang,
    private readonly repoUmkm: IRepositoriUmkm,
    private readonly pengisiBawaanPeran: (profil: ProfilPengguna, muatContoh?: boolean) => Promise<void>,
  ) {}

  async ambilSemuaProfil(): Promise<ProfilPengguna[]> {
    return this.repoProfil.ambilSemuaProfil();
  }

  async ambilProfilAktif(): Promise<ProfilPengguna | null> {
    return this.repoProfil.ambilProfilAktif();
  }

  async buatProfilOnboarding(params: {
    namaPengguna: string;
    peran: PeranPengguna;
    muatContohSimulasi?: boolean;
  }): Promise<ProfilPengguna> {
    const nama = validasiTeksWajib(params.namaPengguna, 'Nama pengguna atau usaha', 60);
    const infoPeran =
      DAFTAR_PERAN_PENGGUNA.find((p) => p.kode === params.peran) ?? DAFTAR_PERAN_PENGGUNA[7];
    const sekarang = new Date().toISOString();

    const profil: ProfilPengguna = {
      id: buatIdUnik('prf'),
      namaPengguna: nama,
      peran: infoPeran.kode,
      jenisPenggunaan: infoPeran.jenisPenggunaanBawaan,
      mataUang: 'IDR',
      formatTanggal: 'DD MMMM YYYY',
      tema: 'terang',
      sembunyikanSaldo: false,
      modulUmkmAktif: infoPeran.aktifkanUmkmBawaan,
      notifikasiAktif: true,
      pengingatHarianAktif: true,
      pengingatJatuhTempoAktif: true,
      peringatanAnggaranAktif: true,
      ringkasanBerkalaAktif: false,
      pinAktif: false,
      sudahOnboarding: true,
      dibuatPada: sekarang,
      diperbaruiPada: sekarang,
    };

    await this.repoProfil.simpanProfil(profil);
    await this.repoProfil.aturProfilAktif(profil.id);
    await this.pengisiBawaanPeran(profil, Boolean(params.muatContohSimulasi));
    return profil;
  }

  async gantiProfilAktif(idProfil: string): Promise<void> {
    await this.repoProfil.aturProfilAktif(idProfil);
  }

  async perbaruiPengaturanProfil(
    profilLama: ProfilPengguna,
    perubahan: Partial<{
      namaPengguna: string;
      peran: PeranPengguna;
      jenisPenggunaan: JenisPenggunaan;
      tema: TemaAplikasi;
      sembunyikanSaldo: boolean;
      modulUmkmAktif: boolean;
      notifikasiAktif: boolean;
      pengingatHarianAktif: boolean;
      pengingatJatuhTempoAktif: boolean;
      peringatanAnggaranAktif: boolean;
      ringkasanBerkalaAktif: boolean;
      pinAktif: boolean;
      formatTanggal: string;
    }>,
  ): Promise<ProfilPengguna> {
    const namaBaru =
      perubahan.namaPengguna !== undefined
        ? validasiTeksWajib(perubahan.namaPengguna, 'Nama pengguna', 60)
        : profilLama.namaPengguna;

    const baru: ProfilPengguna = {
      ...profilLama,
      ...perubahan,
      namaPengguna: namaBaru,
      diperbaruiPada: new Date().toISOString(),
    };
    await this.repoProfil.perbaruiProfil(baru);
    return baru;
  }

  async muatDataBeranda(profil: ProfilPengguna): Promise<RingkasanBeranda> {
    const hariIni = ambilTanggalHariIni();
    const sekarang = new Date();
    const bulanIni = sekarang.getMonth() + 1;
    const tahunIni = sekarang.getFullYear();
    const rentangBulan = ambilRentangBulan(bulanIni, tahunIni);

    const [daftarDompet, semuaTransaksiBulan, transaksiTerbaru, daftarAnggaran, daftarUtang, produkUmkm] =
      await Promise.all([
        this.repoDompet.ambilSemua(profil.id, true),
        this.repoTransaksi.ambilDaftar(profil.id, {
          tanggalMulai: rentangBulan.mulai,
          tanggalSelesai: rentangBulan.selesai,
          urutan: 'terbaru',
        }),
        this.repoTransaksi.ambilDaftar(profil.id, { urutan: 'terbaru' }),
        this.repoAnggaran.ambilBerdasarkanPeriode(profil.id, bulanIni, tahunIni),
        this.repoUtang.ambilSemua(profil.id),
        profil.modulUmkmAktif ? this.repoUmkm.ambilSemuaProduk(profil.id) : Promise.resolve([] as ProdukUmkm[]),
      ]);

    const totalSaldo = daftarDompet.reduce(
      (acc, d) => acc.tambah(d.saldoSaatIni),
      NilaiUang.nol(),
    );

    const arusKas = hitungRingkasanArusKas(semuaTransaksiBulan);

    const ringkasanAnggaran: Anggaran[] = [];
    for (const ang of daftarAnggaran) {
      const terpakaiStr = await this.repoAnggaran.hitungTerpakai(
        profil.id,
        ang.periode,
        ang.idKategori,
        ang.apakahAnggaranUsaha,
        rentangBulan.mulai,
        rentangBulan.selesai,
      );
      const terpakai = NilaiUang.dariString(terpakaiStr);
      const persen = terpakai.persentaseTerhadap(ang.batasNominal);
      const status = persen > 100 ? 'terlampaui' : persen >= 80 ? 'mendekati_batas' : 'aman';
      ringkasanAnggaran.push({
        ...ang,
        terpakaiNominal: terpakai,
        persentaseTerpakai: persen,
        status,
      });
    }

    const kondisiKeuangan = evaluasiKondisiKeuangan({
      pemasukanBulanIni: arusKas.totalPemasukan,
      pengeluaranBulanIni: arusKas.totalPengeluaran,
      daftarAnggaran: ringkasanAnggaran,
      daftarUtangAktif: daftarUtang,
      tanggalHariIni: hariIni,
    });

    // Seri arus kas 7 hari terakhir untuk grafik beranda
    const seriArusKasHarian: { label: string; pemasukan: number; pengeluaran: number }[] = [];
    for (let mundur = 6; mundur >= 0; mundur--) {
      const tgl = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() - mundur);
      const iso = `${tgl.getFullYear()}-${String(tgl.getMonth() + 1).padStart(2, '0')}-${String(tgl.getDate()).padStart(2, '0')}`;
      let masuk = NilaiUang.nol();
      let keluar = NilaiUang.nol();
      for (const tx of semuaTransaksiBulan) {
        if (tx.tanggal !== iso) {
          continue;
        }
        if (tx.jenis === 'pemasukan') {
          masuk = masuk.tambah(tx.nominal);
        } else if (tx.jenis === 'pengeluaran') {
          keluar = keluar.tambah(tx.nominal);
        }
      }
      seriArusKasHarian.push({
        label: iso.slice(8, 10) + '/' + iso.slice(5, 7),
        pemasukan: masuk.keAngkaUntukGrafik(),
        pengeluaran: keluar.keAngkaUntukGrafik(),
      });
    }

    const ringkasanOtomatis = this.susunRingkasanOtomatis({
      semuaTransaksiBulan,
      ringkasanAnggaran,
      daftarUtang,
      produkUmkm,
      hariIni,
      sembunyikan: profil.sembunyikanSaldo,
    });

    const utangJatuhTempoDekat = daftarUtang.filter((u) => u.status !== 'lunas').slice(0, 3);

    return {
      profil,
      totalSaldo,
      pemasukanBulanIni: arusKas.totalPemasukan,
      pengeluaranBulanIni: arusKas.totalPengeluaran,
      selisihBulanIni: arusKas.selisih,
      daftarDompet,
      transaksiTerbaru: transaksiTerbaru.slice(0, 6),
      ringkasanAnggaran,
      kondisiKeuangan,
      utangJatuhTempoDekat,
      seriArusKasHarian,
      ringkasanOtomatis,
    };
  }

  private susunRingkasanOtomatis(params: {
    semuaTransaksiBulan: Transaksi[];
    ringkasanAnggaran: Anggaran[];
    daftarUtang: UtangPiutang[];
    produkUmkm: ProdukUmkm[];
    hariIni: string;
    sembunyikan: boolean;
  }): string[] {
    const poin: string[] = [];

    const kelompokKeluar = new Map<string, NilaiUang>();
    for (const tx of params.semuaTransaksiBulan) {
      if (tx.jenis === 'pengeluaran') {
        const saat = kelompokKeluar.get(tx.namaKategoriTersimpan) ?? NilaiUang.nol();
        kelompokKeluar.set(tx.namaKategoriTersimpan, saat.tambah(tx.nominal));
      }
    }

    if (kelompokKeluar.size > 0) {
      const terbesar = Array.from(kelompokKeluar.entries()).sort((a, b) =>
        b[1].lebihBesarDari(a[1]) ? 1 : -1,
      )[0];
      poin.push(
        `Pos pengeluaran terbesar bulan ini: ${terbesar[0]} (${terbesar[1].keRupiah(params.sembunyikan)}).`,
      );
    }

    const bahayaAnggaran = params.ringkasanAnggaran.filter((a) => a.status !== 'aman');
    if (bahayaAnggaran.length > 0) {
      poin.push(
        `${bahayaAnggaran.length} anggaran perlu dipantau (${bahayaAnggaran[0].nama}: ${bahayaAnggaran[0].persentaseTerpakai.toFixed(0)}%).`,
      );
    }

    const utangLewat = params.daftarUtang.filter(
      (u) => u.status !== 'lunas' && u.tanggalJatuhTempo <= params.hariIni,
    );
    if (utangLewat.length > 0) {
      poin.push(`Terdapat ${utangLewat.length} catatan utang/piutang jatuh tempo hingga hari ini.`);
    }

    const stokTipis = params.produkUmkm.filter((p) => p.kuantitasStok <= p.stokMinimum);
    if (stokTipis.length > 0) {
      poin.push(
        `${stokTipis.length} produk UMKM mendekati atau di bawah batas stok minimum (${stokTipis[0].nama}).`,
      );
    }

    if (poin.length === 0) {
      poin.push('Belum ada peringatan khusus. Pertahankan pencatatan harian secara konsisten.');
    }

    return poin;
  }
}
