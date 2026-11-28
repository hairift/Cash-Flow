import Decimal from 'decimal.js';

Decimal.set({
  precision: 24,
  rounding: Decimal.ROUND_HALF_UP,
});

/**
 * Objek nilai untuk seluruh nominal keuangan menggunakan aritmetika desimal presisi tinggi.
 * Menghindari galat pembulatan IEEE-754 float/double pada perhitungan saldo dan laba rugi.
 */
export class NilaiUang {
  private readonly nilaiInternal: Decimal;

  private constructor(nilai: Decimal) {
    this.nilaiInternal = nilai;
  }

  static nol(): NilaiUang {
    return new NilaiUang(new Decimal(0));
  }

  static dariString(teks: string): NilaiUang {
    const bersih = teks.trim().replace(/\s+/g, '');
    if (!bersih) {
      return NilaiUang.nol();
    }
    const hasil = new Decimal(bersih);
    if (!hasil.isFinite()) {
      throw new Error('Nominal keuangan tidak valid.');
    }
    return new NilaiUang(hasil);
  }

  static dariInputRupiah(teksInput: string): NilaiUang {
    // Mendukung format input Indonesia seperti "150.000", "150.000,50", atau "Rp 150.000"
    let bersih = teksInput.replace(/Rp/gi, '').replace(/\s+/g, '');
    if (bersih.includes(',') && bersih.includes('.')) {
      bersih = bersih.replace(/\./g, '').replace(',', '.');
    } else if (bersih.includes(',')) {
      bersih = bersih.replace(',', '.');
    } else {
      const bagianTitik = bersih.split('.');
      if (bagianTitik.length > 2 || (bagianTitik.length === 2 && bagianTitik[1].length === 3)) {
        bersih = bersih.replace(/\./g, '');
      }
    }
    if (!/^-?\d+(\.\d+)?$/.test(bersih)) {
      throw new Error('Format nominal harus berupa angka yang valid.');
    }
    return NilaiUang.dariString(bersih);
  }

  static dariAngka(angka: number): NilaiUang {
    if (!Number.isFinite(angka)) {
      throw new Error('Nominal keuangan harus bernilai hingga.');
    }
    return new NilaiUang(new Decimal(angka.toString()));
  }

  tambah(lain: NilaiUang): NilaiUang {
    return new NilaiUang(this.nilaiInternal.plus(lain.nilaiInternal));
  }

  kurang(lain: NilaiUang): NilaiUang {
    return new NilaiUang(this.nilaiInternal.minus(lain.nilaiInternal));
  }

  kali(pengali: number | string | NilaiUang): NilaiUang {
    const faktor = pengali instanceof NilaiUang ? pengali.nilaiInternal : new Decimal(pengali);
    return new NilaiUang(this.nilaiInternal.times(faktor));
  }

  bagi(pembagi: number | string | NilaiUang): NilaiUang {
    const penyebut = pembagi instanceof NilaiUang ? pembagi.nilaiInternal : new Decimal(pembagi);
    if (penyebut.isZero()) {
      throw new Error('Pembagi nominal tidak boleh bernilai nol.');
    }
    return new NilaiUang(this.nilaiInternal.dividedBy(penyebut));
  }

  lebihBesarDari(lain: NilaiUang): boolean {
    return this.nilaiInternal.greaterThan(lain.nilaiInternal);
  }

  lebihBesarAtauSama(lain: NilaiUang): boolean {
    return this.nilaiInternal.greaterThanOrEqualTo(lain.nilaiInternal);
  }

  lebihKecilDari(lain: NilaiUang): boolean {
    return this.nilaiInternal.lessThan(lain.nilaiInternal);
  }

  samaDengan(lain: NilaiUang): boolean {
    return this.nilaiInternal.equals(lain.nilaiInternal);
  }

  apakahNegatif(): boolean {
    return this.nilaiInternal.isNegative();
  }

  apakahNolAtauNegatif(): boolean {
    return this.nilaiInternal.lessThanOrEqualTo(0);
  }

  absolut(): NilaiUang {
    return new NilaiUang(this.nilaiInternal.abs());
  }

  persentaseTerhadap(total: NilaiUang): number {
    if (total.nilaiInternal.isZero()) {
      return 0;
    }
    return Number(
      this.nilaiInternal.dividedBy(total.nilaiInternal).times(100).toDecimalPlaces(2).toString(),
    );
  }

  keStringDesimal(): string {
    return this.nilaiInternal.toDecimalPlaces(2).toFixed(2);
  }

  keRupiah(sembunyikanNominal = false): string {
    if (sembunyikanNominal) {
      return 'Rp ••••••';
    }
    const negatif = this.nilaiInternal.isNegative();
    const dibulatkan = this.nilaiInternal.abs().toDecimalPlaces(0);
    const teksUtama = dibulatkan.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return negatif ? `-Rp ${teksUtama}` : `Rp ${teksUtama}`;
  }

  keAngkaUntukGrafik(): number {
    return Number(this.nilaiInternal.toDecimalPlaces(2).toString());
  }
}
