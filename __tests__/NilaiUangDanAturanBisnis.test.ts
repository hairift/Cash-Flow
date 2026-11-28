import {
  evaluasiKondisiKeuangan,
  evaluasiStatusAnggaran,
  hitungRingkasanArusKas,
} from '../src/domain/aturanBisnis/AturanKeuangan';
import { NilaiUang } from '../src/domain/nilaiObjek/NilaiUang';
import {
  KesalahanValidasi,
  validasiKuantitasBulatPositif,
  validasiNominalPositif,
  validasiTanggalIso,
  validasiWaktu,
} from '../src/aplikasi/validasi/ValidasiInputKeuangan';

describe('NilaiUang (Aritmetika Desimal & Format Rupiah)', () => {
  test('menghindari galat floating-point pada penjumlahan dan perkalian', () => {
    const a = NilaiUang.dariString('0.1');
    const b = NilaiUang.dariString('0.2');
    expect(a.tambah(b).keStringDesimal()).toBe('0.30');

    const harga = NilaiUang.dariInputRupiah('Rp 17.500');
    expect(harga.kali(3).keRupiah()).toBe('Rp 52.500');
  });

  test('memformat nominal negatif dan mode privasi tersembunyi dengan benar', () => {
    const defisit = NilaiUang.dariString('-245000');
    expect(defisit.keRupiah()).toBe('-Rp 245.000');
    expect(defisit.keRupiah(true)).toBe('Rp ••••••');
  });

  test('menolak pembagian dengan nol', () => {
    expect(() => NilaiUang.dariString('1000').bagi(0)).toThrow();
  });
});

describe('Validasi Input Keuangan', () => {
  test('menolak nominal nol atau negatif', () => {
    expect(() => validasiNominalPositif('0')).toThrow(KesalahanValidasi);
    expect(() => validasiNominalPositif('-5000')).toThrow(KesalahanValidasi);
    expect(validasiNominalPositif('150.000').keStringDesimal()).toBe('150000.00');
  });

  test('memvalidasi tanggal kalender dan jam dengan ketat', () => {
    expect(validasiTanggalIso('2026-11-28')).toBe('2026-11-28');
    expect(() => validasiTanggalIso('2026-02-30')).toThrow(KesalahanValidasi);
    expect(validasiWaktu('14:30')).toBe('14:30');
    expect(() => validasiWaktu('25:99')).toThrow(KesalahanValidasi);
    expect(() => validasiKuantitasBulatPositif(0)).toThrow(KesalahanValidasi);
  });
});

describe('Aturan Bisnis Anggaran, Arus Kas & Kondisi Keuangan', () => {
  test('mengevaluasi ambang batas anggaran dengan tepat', () => {
    const batas = NilaiUang.dariString('1000000');
    expect(evaluasiStatusAnggaran(batas, NilaiUang.dariString('500000')).status).toBe('aman');
    expect(evaluasiStatusAnggaran(batas, NilaiUang.dariString('800000')).status).toBe('mendekati_batas');
    expect(evaluasiStatusAnggaran(batas, NilaiUang.dariString('1150000')).status).toBe('terlampaui');
  });

  test('menilai kondisi keuangan dari data nyata tanpa klaim palsu', () => {
    const kosong = evaluasiKondisiKeuangan({
      pemasukanBulanIni: NilaiUang.nol(),
      pengeluaranBulanIni: NilaiUang.nol(),
      daftarAnggaran: [],
      daftarUtangAktif: [],
      tanggalHariIni: '2026-11-28',
    });
    expect(kosong.tingkat).toBe('belum_ada_data');

    const sehat = evaluasiKondisiKeuangan({
      pemasukanBulanIni: NilaiUang.dariString('5000000'),
      pengeluaranBulanIni: NilaiUang.dariString('2000000'),
      daftarAnggaran: [],
      daftarUtangAktif: [],
      tanggalHariIni: '2026-11-28',
    });
    expect(sehat.tingkat).toBe('sehat');
    expect(sehat.rasioTabunganPersen).toBe(60);
  });

  test('ringkasan arus kas mengabaikan transaksi transfer antardompet', () => {
    const hasil = hitungRingkasanArusKas([
      {
        id: '1',
        idProfil: 'p1',
        jenis: 'pemasukan',
        nominal: NilaiUang.dariString('1000000'),
        idKategori: null,
        namaKategoriTersimpan: 'Gaji',
        ikonKategoriTersimpan: 'dompet',
        warnaKategoriTersimpan: '#145340',
        idDompetAsal: 'd1',
        idDompetTujuan: null,
        tanggal: '2026-11-28',
        waktu: '09:00',
        sumberPemasukan: 'Kantor',
        penerima: '',
        metodePembayaran: 'Transfer Bank',
        catatan: '',
        uriFotoBukti: null,
        apakahTransaksiUsaha: false,
        jenisKhususUmkm: null,
        idReferensiUtang: null,
        dibuatPada: '',
        diperbaruiPada: '',
      },
      {
        id: '2',
        idProfil: 'p1',
        jenis: 'transfer',
        nominal: NilaiUang.dariString('500000'),
        idKategori: null,
        namaKategoriTersimpan: 'Transfer',
        ikonKategoriTersimpan: 'transfer',
        warnaKategoriTersimpan: '#2C4C54',
        idDompetAsal: 'd1',
        idDompetTujuan: 'd2',
        tanggal: '2026-11-28',
        waktu: '09:30',
        sumberPemasukan: 'd1',
        penerima: 'd2',
        metodePembayaran: 'Transfer Bank',
        catatan: '',
        uriFotoBukti: null,
        apakahTransaksiUsaha: false,
        jenisKhususUmkm: null,
        idReferensiUtang: null,
        dibuatPada: '',
        diperbaruiPada: '',
      },
    ]);

    expect(hasil.totalPemasukan.keStringDesimal()).toBe('1000000.00');
    expect(hasil.totalPengeluaran.keStringDesimal()).toBe('0.00');
  });
});
