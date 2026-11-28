import { bangunKontainerDependensi, KontainerDependensi } from '../src/aplikasi/layanan/KontainerDependensi';
import { ambilTanggalHariIni } from '../src/aplikasi/alat/FormatTanggalIndonesia';
import { DriverSqlJsUji, LayananKeamananUji } from './DriverSqlJsUji';

describe('Pengujian Fitur Tambahan, Keamanan PIN, & Laporan Perbandingan Periode', () => {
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

  test('target tabungan mengalokasikan dana antar dompet tanpa menggandakan pengeluaran', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Mahasiswa Hemat',
      peran: 'mahasiswa',
      muatContohSimulasi: true,
    });
    const dompet = await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id);
    const bank = dompet.find((d) => d.jenis === 'rekening_bank')!;
    const tunai = dompet.find((d) => d.jenis === 'tunai')!;
    const saldoTotalSebelum = await kontainer.kasusDompetKategori.hitungTotalSaldo(profil.id);

    const target = await kontainer.kasusFiturTambahan.buatTargetTabungan({
      idProfil: profil.id,
      nama: 'Beli Laptop Kuliah',
      nominalTargetInput: '500000',
      tanggalTarget: '2027-03-01',
      idDompet: bank.id,
    });

    const setelahSetor = await kontainer.kasusFiturTambahan.tambahSetoranTargetTabungan(
      target,
      '500000',
      tunai.id,
    );
    expect(setelahSetor.selesai).toBe(true);
    expect(setelahSetor.nominalTerkumpul.keStringDesimal()).toBe('500000.00');

    // Alokasi antar dompet menjaga total saldo keseluruhan tetap sama persis
    const saldoTotalSesudah = await kontainer.kasusDompetKategori.hitungTotalSaldo(profil.id);
    expect(saldoTotalSesudah.keStringDesimal()).toBe(saldoTotalSebelum.keStringDesimal());
  });

  test('aset sederhana, catatan keuangan, dan jadwal transaksi berulang berjalan konsisten', async () => {
    const profil = await kontainer.kasusProfilDanBeranda.buatProfilOnboarding({
      namaPengguna: 'Ibu Rumah Tangga',
      peran: 'ibu_rumah_tangga',
    });
    const dompet = (await kontainer.kasusDompetKategori.ambilDaftarDompet(profil.id))[0];
    const kategori = (await kontainer.kasusDompetKategori.ambilDaftarKategori(profil.id, 'pengeluaran'))[0];
    const hariIni = ambilTanggalHariIni();

    await kontainer.kasusFiturTambahan.buatAset({
      idProfil: profil.id,
      nama: 'Emas Antam 1g',
      kategori: 'emas_investasi',
      nilaiEstimasiInput: '1500000',
      tanggalPerolehan: hariIni,
      catatan: 'Simpanan keluarga',
    });

    await kontainer.kasusFiturTambahan.buatCatatanKeuangan({
      idProfil: profil.id,
      judul: 'Rencana Belanja Bulanan',
      isi: 'Prioritaskan kebutuhan pokok sebelum belanja sekunder.',
      tanggal: hariIni,
      nominalReferensiInput: '1200000',
    });

    const jadwal = await kontainer.kasusFiturTambahan.buatTransaksiBerulang({
      idProfil: profil.id,
      judul: 'Iuran Internet Rumah',
      jenis: 'pengeluaran',
      nominalInput: '350000',
      idKategori: kategori.id,
      idDompet: dompet.id,
      frekuensi: 'bulanan',
      tanggalMulai: '2026-11-28',
    });

    await kontainer.kasusFiturTambahan.jalankanJadwalBerulang(jadwal);
    const hasilSemua = await kontainer.kasusFiturTambahan.ambilSemuaFiturTambahan(profil.id);
    expect(hasilSemua.daftarAset).toHaveLength(1);
    expect(hasilSemua.catatanKeuangan).toHaveLength(1);
    expect(hasilSemua.transaksiBerulang[0].tanggalBerikutnya).toBe('2026-12-28');
  });

  test('layanan keamanan PIN menyimpan hash dan menolak PIN salah', async () => {
    await kontainer.layananKeamanan.simpanPin('4829');
    expect(await kontainer.layananKeamanan.apakahPinTersimpan()).toBe(true);
    expect(await kontainer.layananKeamanan.verifikasiPin('4829')).toBe(true);
    expect(await kontainer.layananKeamanan.verifikasiPin('0000')).toBe(false);
    await kontainer.layananKeamanan.hapusPin();
    expect(await kontainer.layananKeamanan.apakahPinTersimpan()).toBe(false);
  });

  test('validasi backup menolak versi skema yang tidak cocok', async () => {
    await expect(
      kontainer.kasusBackupRestore.pulihkanDariJson(
        JSON.stringify({ aplikasi: 'KasTera', skemaVersi: '9.9.9', data: {} }),
      ),
    ).rejects.toThrow(/tidak kompatibel/i);
  });
});
