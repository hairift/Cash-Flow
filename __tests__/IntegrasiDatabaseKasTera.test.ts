import { bangunKontainerDependensi, KontainerDependensi } from '../src/aplikasi/layanan/KontainerDependensi';
import { ambilTanggalHariIni, tambahHariKeTanggal } from '../src/aplikasi/alat/FormatTanggalIndonesia';
import { DriverSqlJsUji, LayananKeamananUji } from './DriverSqlJsUji';

describe('Integrasi End-to-End SQLite KasTera', () => {
  let driver: DriverSqlJsUji;
  let kontainer: KontainerDependensi;

  beforeEach(async () => {
    driver = await DriverSqlJsUji.buatBaru();
    kontainer = await bangunKontainerDependensi({
      driver,
      layananKeamanan: new LayananKeamananUji(),
    });
  });

  afterEach(() => {
    driver.tutup();
  });

  test('onboarding UMKM, pencatatan pemasukan/pengeluaran, dan transfer antardompet tanpa saldo ganda', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Kedai Kopi KasTera',
      peran: 'umkm',
      muatContohSimulasi: false,
    });

    const dompetList = await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id);
    expect(dompetList.length).toBeGreaterThanOrEqual(3);
    const tunai = dompetList.find((d) => d.jenis === 'tunai')!;
    const bank = dompetList.find((d) => d.jenis === 'rekening_bank')!;
    const katMasuk = (await kontainer.kasusDompetKategori.ambilDaftarKategori(profil.id, 'pemasukan'))[0];
    const katKeluar = (await kontainer.kasusDompetKategori.ambilDaftarKategori(profil.id, 'pengeluaran'))[0];
    const hariIni = ambilTanggalHariIni();

    await kontainer.kasusTransaksi.catatTransaksi({
      idProfil: profil.id,
      jenis: 'pemasukan',
      nominalInput: '1000000',
      idKategori: katMasuk.id,
      idDompet: bank.id,
      tanggal: hariIni,
      waktu: '10:00',
      sumberAtauPenerima: 'Klien',
      metodePembayaran: 'Transfer Bank',
      catatan: 'Masuk bank',
      uriFotoBukti: null,
    });

    await kontainer.kasusTransaksi.catatTransaksi({
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominalInput: '200000',
      idKategori: katKeluar.id,
      idDompet: bank.id,
      tanggal: hariIni,
      waktu: '11:00',
      sumberAtauPenerima: 'Pemasok',
      metodePembayaran: 'Transfer Bank',
      catatan: 'Keluar bank',
      uriFotoBukti: null,
    });

    await kontainer.kasusTransaksi.transferAntarDompet({
      idProfil: profil.id,
      nominalInput: '300000',
      idDompetAsal: bank.id,
      idDompetTujuan: tunai.id,
      tanggal: hariIni,
      waktu: '12:00',
      catatan: 'Tarik kas tunai',
    });

    const bankSetelah = await kontainer.repoDompet.ambilBerdasarkanId(bank.id);
    const tunaiSetelah = await kontainer.repoDompet.ambilBerdasarkanId(tunai.id);
    expect(bankSetelah?.saldoSaatIni.keStringDesimal()).toBe('500000.00');
    expect(tunaiSetelah?.saldoSaatIni.keStringDesimal()).toBe('300000.00');

    const totalSaldo = await kontainer.kasusDompetKategori.hitungTotalSaldo(profil.id);
    expect(totalSaldo.keStringDesimal()).toBe('800000.00');

    const laporan = await kontainer.kasusLaporan.buatLaporan({
      idProfil: profil.id,
      jenis: 'bulanan',
      tanggalMulai: tambahHariKeTanggal(hariIni, -30),
      tanggalSelesai: hariIni,
    });
    expect(laporan.totalPemasukan.keStringDesimal()).toBe('1000000.00');
    expect(laporan.totalPengeluaran.keStringDesimal()).toBe('200000.00');
    expect(laporan.selisihBersih.keStringDesimal()).toBe('800000.00');
    expect(kontainer.kasusLaporan.buatKontenCsv(laporan)).toContain('Masuk bank');
  });

  test('validasi hapus dompet dan preservasi label kategori saat kategori diubah atau dihapus', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Riana',
      peran: 'pribadi',
    });
    const dompet = (await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id))[0];
    const katKustom = await kontainer.kasusDompetKategori.buatKategori({
      idProfil: profil.id,
      nama: 'Kopi Spesial',
      jenis: 'pengeluaran',
      ikon: 'makanan',
      warna: '#A84414',
    });

    const tx = await kontainer.kasusTransaksi.catatTransaksi({
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominalInput: '35000',
      idKategori: katKustom.id,
      idDompet: dompet.id,
      tanggal: ambilTanggalHariIni(),
      waktu: '08:30',
      sumberAtauPenerima: 'Kedai',
      metodePembayaran: 'QRIS',
      catatan: 'Ngopi pagi',
      uriFotoBukti: null,
    });

    await expect(kontainer.kasusDompetKategori.hapusDompet(dompet.id)).rejects.toThrow(/transaksi/i);
    await expect(kontainer.kasusDompetKategori.hapusKategori(katKustom.id, false)).rejects.toThrow(/Konfirmasi/i);

    await kontainer.kasusDompetKategori.hapusKategori(katKustom.id, true);
    const txSetelah = await kontainer.kasusTransaksi.ambilDetail(tx.id);
    expect(txSetelah?.namaKategoriTersimpan).toBe('Kopi Spesial');
    expect(txSetelah?.idKategori).toBeNull();
  });

  test('anggaran mendeteksi status mendekati batas dan terlampaui secara otomatis', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Keluarga',
      peran: 'keluarga',
    });
    const dompet = (await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id))[0];
    const katBelanja = (await kontainer.kasusDompetKategori.ambilDaftarKategori(profil.id, 'pengeluaran'))[0];
    const skg = new Date();

    await kontainer.kasusAnggaran.simpanAnggaran({
      idProfil: profil.id,
      nama: 'Belanja Dapur',
      periode: 'bulanan',
      idKategori: katBelanja.id,
      batasNominalInput: '500000',
      apakahAnggaranUsaha: false,
      bulan: skg.getMonth() + 1,
      tahun: skg.getFullYear(),
    });

    await kontainer.kasusTransaksi.catatTransaksi({
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominalInput: '420000',
      idKategori: katBelanja.id,
      idDompet: dompet.id,
      tanggal: ambilTanggalHariIni(),
      waktu: '14:00',
      sumberAtauPenerima: 'Pasar',
      metodePembayaran: 'Tunai',
      catatan: 'Belanja pekan 1',
      uriFotoBukti: null,
    });

    const daftar1 = await kontainer.kasusAnggaran.ambilDaftarAnggaran(
      profil.id,
      skg.getMonth() + 1,
      skg.getFullYear(),
    );
    expect(daftar1[0].status).toBe('mendekati_batas');
    expect(daftar1[0].persentaseTerpakai).toBe(84);

    await kontainer.kasusTransaksi.catatTransaksi({
      idProfil: profil.id,
      jenis: 'pengeluaran',
      nominalInput: '150000',
      idKategori: katBelanja.id,
      idDompet: dompet.id,
      tanggal: ambilTanggalHariIni(),
      waktu: '15:00',
      sumberAtauPenerima: 'Pasar',
      metodePembayaran: 'Tunai',
      catatan: 'Belanja tambahan',
      uriFotoBukti: null,
    });

    const daftar2 = await kontainer.kasusAnggaran.ambilDaftarAnggaran(
      profil.id,
      skg.getMonth() + 1,
      skg.getFullYear(),
    );
    expect(daftar2[0].status).toBe('terlampaui');
    expect(daftar2[0].persentaseTerpakai).toBe(114);
  });

  test('utang dan piutang cicilan mengurangi kewajiban dan memperbarui dompet tanpa transaksi ganda', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Freelancer',
      peran: 'freelancer',
    });
    const dompet = (await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id))[0];
    const hariIni = ambilTanggalHariIni();

    const piutang = await kontainer.kasusUtangPiutang.buatCatatanUtangPiutang({
      idProfil: profil.id,
      jenis: 'piutang',
      namaPihak: 'Klien Desain',
      nominalInput: '1000000',
      tanggalTransaksi: hariIni,
      tanggalJatuhTempo: tambahHariKeTanggal(hariIni, 10),
      deskripsi: 'Termin 1 proyek aplikasi',
      idDompetTerkait: dompet.id,
    });

    const setelahCicil1 = await kontainer.kasusUtangPiutang.catatPembayaranAtauPenerimaan({
      utangPiutang: piutang,
      nominalBayarInput: '400000',
      idDompet: dompet.id,
      catatan: 'DP masuk',
    });
    expect(setelahCicil1.status).toBe('cicilan');
    expect(setelahCicil1.sisaKewajiban.keStringDesimal()).toBe('600000.00');

    const setelahLunas = await kontainer.kasusUtangPiutang.catatPembayaranAtauPenerimaan({
      utangPiutang: setelahCicil1,
      nominalBayarInput: '600000',
      idDompet: dompet.id,
      catatan: 'Pelunasan',
    });
    expect(setelahLunas.status).toBe('lunas');
    expect(setelahLunas.sisaKewajiban.keStringDesimal()).toBe('0.00');

    const dompetAkhir = await kontainer.repoDompet.ambilBerdasarkanId(dompet.id);
    expect(dompetAkhir?.saldoSaatIni.keStringDesimal()).toBe('1000000.00');

    const daftarTrx = await kontainer.kasusTransaksi.ambilDaftar(profil.id);
    expect(daftarTrx).toHaveLength(2);
  });

  test('modul UMKM menghitung HPP, stok, biaya operasional, dan laba bersih secara akurat', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Toko Kopi Jaya',
      peran: 'pedagang',
    });
    const dompetUsaha = (await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id)).find(
      (d) => d.apakahDompetUsaha,
    )!;
    const hariIni = ambilTanggalHariIni();

    await kontainer.kasusUmkm.catatModalAtauBiayaOperasional({
      idProfil: profil.id,
      tipe: 'modal_usaha',
      nominalInput: '2000000',
      idDompet: dompetUsaha.id,
      tanggal: hariIni,
      waktu: '08:00',
      keterangan: 'Modal awal toko',
    });

    const produk = await kontainer.kasusUmkm.simpanProduk({
      idProfil: profil.id,
      kodeSku: 'KP-01',
      nama: 'Kopi Robusta 250g',
      satuan: 'bungkus',
      hargaBeliInput: '20000',
      hargaJualInput: '35000',
      kuantitasStok: 10,
    });

    await kontainer.kasusUmkm.catatPembelianStok({
      idProfil: profil.id,
      idProduk: produk.id,
      kuantitas: 5,
      hargaBeliSatuanInput: '20000',
      idDompetSumber: dompetUsaha.id,
      pemasok: 'Petani Lampung',
      tanggal: hariIni,
      waktu: '09:00',
    });

    await kontainer.kasusUmkm.catatPenjualanProduk({
      idProfil: profil.id,
      idProduk: produk.id,
      kuantitas: 4,
      idDompetTujuan: dompetUsaha.id,
      tanggal: hariIni,
      waktu: '10:30',
      metodePembayaran: 'Tunai',
    });

    await kontainer.kasusUmkm.catatModalAtauBiayaOperasional({
      idProfil: profil.id,
      tipe: 'biaya_operasional',
      nominalInput: '25000',
      idDompet: dompetUsaha.id,
      tanggal: hariIni,
      waktu: '11:00',
      keterangan: 'Plastik kemasan & listrik',
    });

    const produkAkhir = await kontainer.repoUmkm.ambilProdukBerdasarkanId(produk.id);
    expect(produkAkhir?.kuantitasStok).toBe(11);

    const ringkasan = await kontainer.kasusUmkm.ambilRingkasanUmkm(profil.id);
    // Omzet = 4 * 35.000 = 140.000
    // HPP = 4 * 20.000 = 80.000 -> Laba Kotor = 60.000
    // Biaya Operasional = 25.000 -> Laba Bersih = 35.000 (modal 2jt tidak dihitung laba!)
    expect(ringkasan.labaRugi.totalOmzet.keStringDesimal()).toBe('140000.00');
    expect(ringkasan.labaRugi.totalHpp.keStringDesimal()).toBe('80000.00');
    expect(ringkasan.labaRugi.labaKotor.keStringDesimal()).toBe('60000.00');
    expect(ringkasan.labaRugi.totalBiayaOperasional.keStringDesimal()).toBe('25000.00');
    expect(ringkasan.labaRugi.labaBersih.keStringDesimal()).toBe('35000.00');
  });

  test('backup JSON, validasi checksum, penolakan data korup, dan pemulihan atomik', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Pengguna Backup',
      peran: 'karyawan',
      muatContohSimulasi: true,
    });
    const jumlahAwal = (await kontainer.kasusTransaksi.ambilDaftar(profil.id)).length;
    expect(jumlahAwal).toBeGreaterThan(0);

    const { jsonString } = await kontainer.kasusBackupRestore.buatJsonBackup();
    const rusak = jsonString.replace('Pengguna Backup', 'Nama Diubah Tanpa Checksum');
    await expect(kontainer.kasusBackupRestore.pulihkanDariJson(rusak)).rejects.toThrow(/Checksum/i);

    await driver.jalankanEksekusi('DELETE FROM transaksi;');
    expect(await kontainer.kasusTransaksi.ambilDaftar(profil.id)).toHaveLength(0);

    const dipulihkan = await kontainer.kasusBackupRestore.pulihkanDariJson(jsonString);
    expect(dipulihkan.jumlahTransaksiDipulihkan).toBe(jumlahAwal);
    expect(await kontainer.kasusTransaksi.ambilDaftar(profil.id)).toHaveLength(jumlahAwal);
  });
});
