import { createHash } from 'crypto';
import initSqlJs, { Database } from 'sql.js';
import { IDriverSqlite, NilaiBindSql } from '../src/infrastruktur/database/KoneksiDatabase';
import { ILayananKeamanan } from '../src/aplikasi/layanan/AntarmukaLayanan';

/**
 * Driver SQLite nyata berbasis WebAssembly (sql.js) untuk pengujian integrasi
 * agar seluruh DDL, kunci asing, indeks, dan transaksi atomik benar-benar diuji.
 */
export class DriverSqlJsUji implements IDriverSqlite {
  private dalamTransaksi = false;

  private constructor(private readonly db: Database) {}

  static async buatBaru(): Promise<DriverSqlJsUji> {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    return new DriverSqlJsUji(db);
  }

  async jalankanEksekusi(sql: string, parameter: NilaiBindSql[] = []): Promise<void> {
    this.db.run(sql, parameter);
  }

  async ambilSatu<T>(sql: string, parameter: NilaiBindSql[] = []): Promise<T | null> {
    const daftar = await this.ambilBanyak<T>(sql, parameter);
    return daftar[0] ?? null;
  }

  async ambilBanyak<T>(sql: string, parameter: NilaiBindSql[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    stmt.bind(parameter);
    const hasil: T[] = [];
    while (stmt.step()) {
      hasil.push(stmt.getAsObject() as unknown as T);
    }
    stmt.free();
    return hasil;
  }

  async jalankanDalamTransaksi<T>(tugas: () => Promise<T>): Promise<T> {
    if (this.dalamTransaksi) {
      return tugas();
    }
    this.dalamTransaksi = true;
    this.db.run('BEGIN TRANSACTION;');
    try {
      const hasil = await tugas();
      this.db.run('COMMIT;');
      return hasil;
    } catch (galat) {
      this.db.run('ROLLBACK;');
      throw galat;
    } finally {
      this.dalamTransaksi = false;
    }
  }

  tutup(): void {
    this.db.close();
  }
}

export class LayananKeamananUji implements ILayananKeamanan {
  private hashTersimpan: string | null = null;

  async hitungSha256(teks: string): Promise<string> {
    return createHash('sha256').update(teks, 'utf8').digest('hex');
  }

  async simpanPin(pin: string): Promise<void> {
    this.hashTersimpan = await this.hitungSha256(`kastera_garam_lokal:${pin}`);
  }

  async verifikasiPin(pin: string): Promise<boolean> {
    if (!this.hashTersimpan) {
      return true;
    }
    const kandidat = await this.hitungSha256(`kastera_garam_lokal:${pin}`);
    return kandidat === this.hashTersimpan;
  }

  async hapusPin(): Promise<void> {
    this.hashTersimpan = null;
  }

  async apakahPinTersimpan(): Promise<boolean> {
    return Boolean(this.hashTersimpan);
  }
}
