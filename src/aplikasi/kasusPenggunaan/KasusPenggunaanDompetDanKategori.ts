import { Dompet, Kategori } from '../../domain/entitas/EntitasKeuangan';
import { JenisDompet } from '../../domain/entitas/TipeUmum';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import { IRepositoriDompet, IRepositoriKategori } from '../../domain/repositori/AntarmukaRepositori';
import { buatIdUnik } from '../alat/FormatTanggalIndonesia';
import { KesalahanValidasi, validasiNominalNonNegatif, validasiTeksWajib } from '../validasi/ValidasiInputKeuangan';

export class KasusPenggunaanDompetDanKategori {
  constructor(
    private readonly repoDompet: IRepositoriDompet,
    private readonly repoKategori: IRepositoriKategori,
  ) {}

  async ambilDaftarDompet(idProfil: string): Promise<Dompet[]> {
    return this.repoDompet.ambilSemua(idProfil, true);
  }

  async hitungTotalSaldo(idProfil: string): Promise<NilaiUang> {
    const daftar = await this.repoDompet.ambilSemua(idProfil, true);
    return daftar.reduce((akumulasi, dompet) => akumulasi.tambah(dompet.saldoSaatIni), NilaiUang.nol());
  }

  async buatDompet(params: {
    idProfil: string;
    nama: string;
    jenis: JenisDompet;
    saldoAwalInput: string;
    apakahDompetUsaha: boolean;
    warna: string;
    ikon: string;
  }): Promise<Dompet> {
    const nama = validasiTeksWajib(params.nama, 'Nama dompet', 60);
    const saldoAwal = validasiNominalNonNegatif(params.saldoAwalInput || '0', 'Saldo awal');

    const dompetBaru: Dompet = {
      id: buatIdUnik('dmp'),
      idProfil: params.idProfil,
      nama,
      jenis: params.jenis,
      saldoAwal,
      saldoSaatIni: saldoAwal,
      apakahDompetUsaha: params.apakahDompetUsaha || params.jenis === 'usaha',
      warna: params.warna || '#145340',
      ikon: params.ikon || 'dompet',
      aktif: true,
      dibuatPada: new Date().toISOString(),
    };

    await this.repoDompet.simpan(dompetBaru);
    return dompetBaru;
  }

  async ubahDompet(params: {
    idDompet: string;
    nama: string;
    jenis?: JenisDompet;
    saldoAwalInput?: string;
    apakahDompetUsaha?: boolean;
    warna?: string;
    ikon?: string;
  }): Promise<Dompet> {
    const lama = await this.repoDompet.ambilBerdasarkanId(params.idDompet);
    if (!lama) {
      throw new KesalahanValidasi('Dompet tidak ditemukan.');
    }

    const nama = validasiTeksWajib(params.nama, 'Nama dompet', 60);
    let saldoAwalBaru = lama.saldoAwal;
    let saldoSaatIniBaru = lama.saldoSaatIni;

    if (params.saldoAwalInput !== undefined) {
      saldoAwalBaru = validasiNominalNonNegatif(params.saldoAwalInput || '0', 'Saldo awal');
      const selisihAwal = saldoAwalBaru.kurang(lama.saldoAwal);
      saldoSaatIniBaru = lama.saldoSaatIni.tambah(selisihAwal);
    }

    const diperbarui: Dompet = {
      ...lama,
      nama,
      jenis: params.jenis ?? lama.jenis,
      saldoAwal: saldoAwalBaru,
      saldoSaatIni: saldoSaatIniBaru,
      apakahDompetUsaha: params.apakahDompetUsaha ?? lama.apakahDompetUsaha,
      warna: params.warna ?? lama.warna,
      ikon: params.ikon ?? lama.ikon,
    };

    await this.repoDompet.perbarui(diperbarui);
    return diperbarui;
  }

  async hapusDompet(idDompet: string): Promise<void> {
    const dompet = await this.repoDompet.ambilBerdasarkanId(idDompet);
    if (!dompet) {
      throw new KesalahanValidasi('Dompet tidak ditemukan.');
    }

    const jumlahTransaksi = await this.repoDompet.hitungTransaksiTerkait(idDompet);
    if (jumlahTransaksi > 0) {
      throw new KesalahanValidasi(
        `Dompet "${dompet.nama}" masih digunakan oleh ${jumlahTransaksi} transaksi. Pindahkan atau hapus transaksi terkait terlebih dahulu.`,
      );
    }

    const semuaDompet = await this.repoDompet.ambilSemua(dompet.idProfil, true);
    if (semuaDompet.length <= 1) {
      throw new KesalahanValidasi('Minimal harus ada satu dompet aktif pada profil ini.');
    }

    await this.repoDompet.hapus(idDompet);
  }

  async ambilDaftarKategori(idProfil: string, jenis?: 'pemasukan' | 'pengeluaran'): Promise<Kategori[]> {
    return this.repoKategori.ambilSemua(idProfil, jenis);
  }

  async buatKategori(params: {
    idProfil: string;
    nama: string;
    jenis: 'pemasukan' | 'pengeluaran';
    ikon: string;
    warna: string;
  }): Promise<Kategori> {
    const nama = validasiTeksWajib(params.nama, 'Nama kategori', 50);
    const semua = await this.repoKategori.ambilSemua(params.idProfil, params.jenis);
    const duplikat = semua.some((k) => k.nama.toLowerCase() === nama.toLowerCase());
    if (duplikat) {
      throw new KesalahanValidasi(`Kategori "${nama}" sudah tersedia.`);
    }

    const kategoriBaru: Kategori = {
      id: buatIdUnik('kat'),
      idProfil: params.idProfil,
      nama,
      jenis: params.jenis,
      ikon: params.ikon || 'tag',
      warna: params.warna || '#145340',
      bawaan: false,
      aktif: true,
      dibuatPada: new Date().toISOString(),
    };

    await this.repoKategori.simpan(kategoriBaru);
    return kategoriBaru;
  }

  async ubahKategori(params: {
    idKategori: string;
    nama: string;
    ikon: string;
    warna: string;
  }): Promise<Kategori> {
    const lama = await this.repoKategori.ambilBerdasarkanId(params.idKategori);
    if (!lama) {
      throw new KesalahanValidasi('Kategori tidak ditemukan.');
    }
    const nama = validasiTeksWajib(params.nama, 'Nama kategori', 50);

    // Transaksi lama menyimpan salinan snapshot sehingga tidak kehilangan label sejarahnya
    const baru: Kategori = {
      ...lama,
      nama,
      ikon: params.ikon || lama.ikon,
      warna: params.warna || lama.warna,
    };

    await this.repoKategori.perbarui(baru);
    return baru;
  }

  async hapusKategori(idKategori: string, konfirmasiDenganRiwayat = false): Promise<{ jumlahTransaksiTerkait: number }> {
    const kategori = await this.repoKategori.ambilBerdasarkanId(idKategori);
    if (!kategori) {
      throw new KesalahanValidasi('Kategori tidak ditemukan.');
    }

    const daftarSejenis = await this.repoKategori.ambilSemua(kategori.idProfil, kategori.jenis);
    if (daftarSejenis.length <= 1) {
      throw new KesalahanValidasi(`Minimal harus tersisa satu kategori ${kategori.jenis}.`);
    }

    const jumlahTerkait = await this.repoKategori.hitungTransaksiTerkait(idKategori);
    if (jumlahTerkait > 0 && !konfirmasiDenganRiwayat) {
      throw new KesalahanValidasi(
        `Kategori "${kategori.nama}" dipakai oleh ${jumlahTerkait} transaksi. Konfirmasi penghapusan untuk tetap menyimpan label historis pada transaksi lama.`,
      );
    }

    await this.repoKategori.hapus(idKategori);
    return { jumlahTransaksiTerkait: jumlahTerkait };
  }
}
