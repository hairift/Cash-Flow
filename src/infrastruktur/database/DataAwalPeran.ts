import {
  Anggaran,
  AsetPengguna,
  Dompet,
  Kategori,
  ProdukUmkm,
  ProfilPengguna,
  TargetTabungan,
  Transaksi,
  UtangPiutang,
} from '../../domain/entitas/EntitasKeuangan';
import { NilaiUang } from '../../domain/nilaiObjek/NilaiUang';
import {
  IRepositoriAnggaran,
  IRepositoriDompet,
  IRepositoriFiturTambahan,
  IRepositoriKategori,
  IRepositoriTransaksi,
  IRepositoriUmkm,
  IRepositoriUtangPiutang,
} from '../../domain/repositori/AntarmukaRepositori';
import {
  ambilTanggalHariIni,
  ambilWaktuSekarang,
  buatIdUnik,
  tambahHariKeTanggal,
} from '../../aplikasi/alat/FormatTanggalIndonesia';

interface DefinisiKategoriBawaan {
  nama: string;
  jenis: 'pemasukan' | 'pengeluaran';
  ikon: string;
  warna: string;
}

const KATEGORI_PEMASUKAN_BAWAAN: DefinisiKategoriBawaan[] = [
  { nama: 'Penjualan', jenis: 'pemasukan', ikon: 'toko', warna: '#145340' },
  { nama: 'Gaji', jenis: 'pemasukan', ikon: 'dompet', warna: '#156E4B' },
  { nama: 'Pendapatan usaha', jenis: 'pemasukan', ikon: 'grafik', warna: '#1F5E87' },
  { nama: 'Keuntungan', jenis: 'pemasukan', ikon: 'koin', warna: '#145340' },
  { nama: 'Bonus', jenis: 'pemasukan', ikon: 'hadiah', warna: '#2C4C54' },
  { nama: 'Hadiah', jenis: 'pemasukan', ikon: 'hadiah', warna: '#156E4B' },
  { nama: 'Piutang diterima', jenis: 'pemasukan', ikon: 'piutang', warna: '#1F5E87' },
  { nama: 'Pendapatan freelance', jenis: 'pemasukan', ikon: 'proyek', warna: '#2C4C54' },
  { nama: 'Pendapatan lainnya', jenis: 'pemasukan', ikon: 'tag', warna: '#4D5B56' },
];

const KATEGORI_PENGELUARAN_BAWAAN: DefinisiKategoriBawaan[] = [
  { nama: 'Belanja kebutuhan', jenis: 'pengeluaran', ikon: 'keranjang', warna: '#B84E1B' },
  { nama: 'Makanan dan minuman', jenis: 'pengeluaran', ikon: 'makanan', warna: '#9A5B13' },
  { nama: 'Transportasi', jenis: 'pengeluaran', ikon: 'transport', warna: '#2C4C54' },
  { nama: 'Tagihan listrik', jenis: 'pengeluaran', ikon: 'listrik', warna: '#9A5B13' },
  { nama: 'Air dan internet', jenis: 'pengeluaran', ikon: 'internet', warna: '#1F5E87' },
  { nama: 'Pendidikan', jenis: 'pengeluaran', ikon: 'buku', warna: '#145340' },
  { nama: 'Kesehatan', jenis: 'pengeluaran', ikon: 'kesehatan', warna: '#B32E2E' },
  { nama: 'Operasional usaha', jenis: 'pengeluaran', ikon: 'operasional', warna: '#B84E1B' },
  { nama: 'Pembelian stok barang', jenis: 'pengeluaran', ikon: 'kotak', warna: '#2C4C54' },
  { nama: 'Gaji karyawan', jenis: 'pengeluaran', ikon: 'orang', warna: '#1F5E87' },
  { nama: 'Sewa tempat', jenis: 'pengeluaran', ikon: 'gedung', warna: '#4D5B56' },
  { nama: 'Cicilan', jenis: 'pengeluaran', ikon: 'utang', warna: '#B32E2E' },
  { nama: 'Hiburan', jenis: 'pengeluaran', ikon: 'hiburan', warna: '#2C4C54' },
  { nama: 'Sedekah dan donasi', jenis: 'pengeluaran', ikon: 'donasi', warna: '#156E4B' },
  { nama: 'Pengeluaran lainnya', jenis: 'pengeluaran', ikon: 'tag', warna: '#4D5B56' },
];

export async function isiDataAwalBerdasarkanPeran(params: {
  profil: ProfilPengguna;
  muatContohSimulasi: boolean;
  repoDompet: IRepositoriDompet;
  repoKategori: IRepositoriKategori;
  repoTransaksi: IRepositoriTransaksi;
  repoAnggaran: IRepositoriAnggaran;
  repoUtang: IRepositoriUtangPiutang;
  repoUmkm: IRepositoriUmkm;
  repoTambahan: IRepositoriFiturTambahan;
}): Promise<void> {
  const { profil, muatContohSimulasi } = params;
  const sekarang = new Date().toISOString();
  const hariIni = ambilTanggalHariIni();
  const waktu = ambilWaktuSekarang();

  const daftarKategoriPemasukan: Kategori[] = [];
  const daftarKategoriPengeluaran: Kategori[] = [];

  for (const item of [...KATEGORI_PEMASUKAN_BAWAAN, ...KATEGORI_PENGELUARAN_BAWAAN]) {
    const kat: Kategori = {
      id: buatIdUnik('kat'),
      idProfil: profil.id,
      nama: item.nama,
      jenis: item.jenis,
      ikon: item.ikon,
      warna: item.warna,
      bawaan: true,
      aktif: true,
      dibuatPada: sekarang,
    };
    await params.repoKategori.simpan(kat);
    if (kat.jenis === 'pemasukan') {
      daftarKategoriPemasukan.push(kat);
    } else {
      daftarKategoriPengeluaran.push(kat);
    }
  }

  // Siapkan dompet awal sesuai peran (saldo awal 0 kecuali pengguna memilih simulasi eksplisit)
  const dompetTunai: Dompet = {
    id: buatIdUnik('dmp'),
    idProfil: profil.id,
    nama: 'Uang Tunai',
    jenis: 'tunai',
    saldoAwal: muatContohSimulasi ? NilaiUang.dariString('750000') : NilaiUang.nol(),
    saldoSaatIni: muatContohSimulasi ? NilaiUang.dariString('750000') : NilaiUang.nol(),
    apakahDompetUsaha: false,
    warna: '#145340',
    ikon: 'tunai',
    aktif: true,
    dibuatPada: sekarang,
  };

  const dompetUtamaBank: Dompet = {
    id: buatIdUnik('dmp'),
    idProfil: profil.id,
    nama:
      profil.jenisPenggunaan === 'keluarga'
        ? 'Rekening Keluarga'
        : 'Rekening Bank',
    jenis: profil.jenisPenggunaan === 'keluarga' ? 'keluarga' : 'rekening_bank',
    saldoAwal: muatContohSimulasi ? NilaiUang.dariString('4250000') : NilaiUang.nol(),
    saldoSaatIni: muatContohSimulasi ? NilaiUang.dariString('4250000') : NilaiUang.nol(),
    apakahDompetUsaha: false,
    warna: '#2C4C54',
    ikon: 'bank',
    aktif: true,
    dibuatPada: sekarang,
  };

  await params.repoDompet.simpan(dompetTunai);
  await params.repoDompet.simpan(dompetUtamaBank);

  let dompetUsaha: Dompet | null = null;
  if (profil.modulUmkmAktif || profil.peran === 'freelancer') {
    dompetUsaha = {
      id: buatIdUnik('dmp'),
      idProfil: profil.id,
      nama: profil.peran === 'freelancer' ? 'Rekening Proyek' : 'Kas Usaha',
      jenis: 'usaha',
      saldoAwal: muatContohSimulasi ? NilaiUang.dariString('3500000') : NilaiUang.nol(),
      saldoSaatIni: muatContohSimulasi ? NilaiUang.dariString('3500000') : NilaiUang.nol(),
      apakahDompetUsaha: true,
      warna: '#B84E1B',
      ikon: 'toko',
      aktif: true,
      dibuatPada: sekarang,
    };
    await params.repoDompet.simpan(dompetUsaha);
  }

  const dompetEwallet: Dompet = {
    id: buatIdUnik('dmp'),
    idProfil: profil.id,
    nama: 'E-Wallet',
    jenis: 'ewallet',
    saldoAwal: muatContohSimulasi ? NilaiUang.dariString('450000') : NilaiUang.nol(),
    saldoSaatIni: muatContohSimulasi ? NilaiUang.dariString('450000') : NilaiUang.nol(),
    apakahDompetUsaha: false,
    warna: '#1F5E87',
    ikon: 'ponsel',
    aktif: true,
    dibuatPada: sekarang,
  };
  await params.repoDompet.simpan(dompetEwallet);

  if (!muatContohSimulasi) {
    return;
  }

  // Data simulasi opsional hanya diisi ketika pengguna menekan tombol "Muat Contoh Data Simulasi"
  const cariKat = (nama: string, jenis: 'pemasukan' | 'pengeluaran') =>
    (jenis === 'pemasukan' ? daftarKategoriPemasukan : daftarKategoriPengeluaran).find(
      (k) => k.nama.toLowerCase() === nama.toLowerCase(),
    ) ?? (jenis === 'pemasukan' ? daftarKategoriPemasukan[0] : daftarKategoriPengeluaran[0]);

  const katGaji = cariKat(profil.peran === 'mahasiswa' ? 'Bonus' : 'Gaji', 'pemasukan');
  const katMakan = cariKat('Makanan dan minuman', 'pengeluaran');
  const katBelanja = cariKat('Belanja kebutuhan', 'pengeluaran');
  const katListrik = cariKat('Tagihan listrik', 'pengeluaran');

  const contohTx: Transaksi[] = [
    {
      id: buatIdUnik('trx'),
      idProfil: profil.id,
      jenis: 'pemasukan',
      nominal: NilaiUang.dariString('5200000'),
      idKategori: katGaji.id,
      namaKategoriTersimpan: katGaji.nama,
      ikonKategoriTersimpan: katGaji.ikon,
      warnaKategoriTersimpan: katGaji.warna,
      idDompetAsal: dompetUtamaBank.id,
      idDompetTujuan: null,
      tanggal: tambahHariKeTanggal(hariIni, -5),
      waktu: '09:15',
      sumberPemasukan: profil.peran === 'mahasiswa' ? 'Kiriman Orang Tua' : 'Pendapatan Bulanan',
      penerima: '',
      metodePembayaran: 'Transfer Bank',
      catatan: 'Simulasi pemasukan utama bulan berjalan',
      uriFotoBukti: null,
      apakahTransaksiUsaha: false,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarang,
      diperbaruiPada: sekarang,
    },
    {
      id: buatIdUnik('trx'),
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominal: NilaiUang.dariString('85000'),
      idKategori: katBelanja.id,
      namaKategoriTersimpan: katBelanja.nama,
      ikonKategoriTersimpan: katBelanja.ikon,
      warnaKategoriTersimpan: katBelanja.warna,
      idDompetAsal: dompetTunai.id,
      idDompetTujuan: null,
      tanggal: tambahHariKeTanggal(hariIni, -2),
      waktu: '09:42',
      sumberPemasukan: '',
      penerima: 'Toko Sumber Rejeki',
      metodePembayaran: 'Tunai',
      catatan: 'Simulasi belanja kopi bubuk, gula pasir, susu, dan kemasan',
      uriFotoBukti: null,
      apakahTransaksiUsaha: false,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarang,
      diperbaruiPada: sekarang,
    },
    {
      id: buatIdUnik('trx'),
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominal: NilaiUang.dariString('315000'),
      idKategori: katListrik.id,
      namaKategoriTersimpan: katListrik.nama,
      ikonKategoriTersimpan: katListrik.ikon,
      warnaKategoriTersimpan: katListrik.warna,
      idDompetAsal: dompetEwallet.id,
      idDompetTujuan: null,
      tanggal: tambahHariKeTanggal(hariIni, -1),
      waktu: '13:20',
      sumberPemasukan: '',
      penerima: 'Token Listrik PLN',
      metodePembayaran: 'E-Wallet',
      catatan: 'Simulasi tagihan listrik bulanan',
      uriFotoBukti: null,
      apakahTransaksiUsaha: false,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarang,
      diperbaruiPada: sekarang,
    },
    {
      id: buatIdUnik('trx'),
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominal: NilaiUang.dariString('42000'),
      idKategori: katMakan.id,
      namaKategoriTersimpan: katMakan.nama,
      ikonKategoriTersimpan: katMakan.ikon,
      warnaKategoriTersimpan: katMakan.warna,
      idDompetAsal: dompetTunai.id,
      idDompetTujuan: null,
      tanggal: hariIni,
      waktu,
      sumberPemasukan: '',
      penerima: 'Warung Makan Sederhana',
      metodePembayaran: 'QRIS',
      catatan: 'Simulasi makan siang',
      uriFotoBukti: null,
      apakahTransaksiUsaha: false,
      jenisKhususUmkm: null,
      idReferensiUtang: null,
      dibuatPada: sekarang,
      diperbaruiPada: sekarang,
    },
  ];

  for (const tx of contohTx) {
    await params.repoTransaksi.catatTransaksiAtomik(tx);
  }

  const tglObj = new Date();
  const anggaranContoh: Anggaran = {
    id: buatIdUnik('ang'),
    idProfil: profil.id,
    nama: 'Anggaran Makanan & Minuman',
    periode: 'bulanan',
    idKategori: katMakan.id,
    namaKategori: katMakan.nama,
    batasNominal: NilaiUang.dariString('1200000'),
    terpakaiNominal: NilaiUang.nol(),
    persentaseTerpakai: 0,
    status: 'aman',
    apakahAnggaranUsaha: false,
    bulan: tglObj.getMonth() + 1,
    tahun: tglObj.getFullYear(),
    mingguKe: null,
    aktif: true,
    dibuatPada: sekarang,
  };
  await params.repoAnggaran.simpan(anggaranContoh);

  const targetContoh: TargetTabungan = {
    id: buatIdUnik('trg'),
    idProfil: profil.id,
    nama: 'Dana Darurat 3 Bulan',
    nominalTarget: NilaiUang.dariString('10000000'),
    nominalTerkumpul: NilaiUang.dariString('2500000'),
    tanggalTarget: tambahHariKeTanggal(hariIni, 180),
    idDompet: dompetUtamaBank.id,
    selesai: false,
    dibuatPada: sekarang,
  };
  await params.repoTambahan.simpanTargetTabungan(targetContoh);

  const asetContoh: AsetPengguna = {
    id: buatIdUnik('ast'),
    idProfil: profil.id,
    nama: 'Logam Mulia 2 Gram',
    kategori: 'emas_investasi',
    nilaiEstimasi: NilaiUang.dariString('2900000'),
    tanggalPerolehan: tambahHariKeTanggal(hariIni, -60),
    catatan: 'Contoh aset simpanan jangka panjang',
    dibuatPada: sekarang,
  };
  await params.repoTambahan.simpanAset(asetContoh);

  const piutangContoh: UtangPiutang = {
    id: buatIdUnik('utg'),
    idProfil: profil.id,
    jenis: 'piutang',
    namaPihak: 'Pelanggan Mitra',
    nominalTotal: NilaiUang.dariString('450000'),
    sisaKewajiban: NilaiUang.dariString('450000'),
    tanggalTransaksi: tambahHariKeTanggal(hariIni, -3),
    tanggalJatuhTempo: tambahHariKeTanggal(hariIni, 7),
    deskripsi: 'Simulasi tagihan pelunasan pesanan',
    status: 'belum_lunas',
    idDompetTerkait: dompetUsaha?.id ?? dompetUtamaBank.id,
    dibuatPada: sekarang,
  };
  await params.repoUtang.simpan(piutangContoh);

  if (profil.modulUmkmAktif && dompetUsaha) {
    const produk1: ProdukUmkm = {
      id: buatIdUnik('prd'),
      idProfil: profil.id,
      kodeSku: 'Kopi-250',
      nama: 'Kopi Bubuk Robusta 250g',
      satuan: 'bungkus',
      hargaBeli: NilaiUang.dariString('24000'),
      hargaJual: NilaiUang.dariString('38000'),
      kuantitasStok: 24,
      stokMinimum: 5,
      aktif: true,
      dibuatPada: sekarang,
    };
    const produk2: ProdukUmkm = {
      id: buatIdUnik('prd'),
      idProfil: profil.id,
      kodeSku: 'Minum-Botol',
      nama: 'Es Kopi Susu Botol 250ml',
      satuan: 'botol',
      hargaBeli: NilaiUang.dariString('9500'),
      hargaJual: NilaiUang.dariString('18000'),
      kuantitasStok: 30,
      stokMinimum: 8,
      aktif: true,
      dibuatPada: sekarang,
    };
    await params.repoUmkm.simpanProduk(produk1);
    await params.repoUmkm.simpanProduk(produk2);
  }
}
