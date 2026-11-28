import * as SQLite from 'expo-sqlite';
import { IDriverSqlite, NilaiBindSql } from './KoneksiDatabase';

export class DriverExpoSqlite implements IDriverSqlite {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  constructor(private readonly namaDatabase = 'kastera_keuangan.db') {}

  private async ambilDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = SQLite.openDatabaseAsync(this.namaDatabase);
    }
    return this.dbPromise;
  }

  async jalankanEksekusi(sql: string, parameter: NilaiBindSql[] = []): Promise<void> {
    const db = await this.ambilDb();
    await db.runAsync(sql, parameter);
  }

  async ambilSatu<T>(sql: string, parameter: NilaiBindSql[] = []): Promise<T | null> {
    const db = await this.ambilDb();
    const hasil = await db.getFirstAsync<T>(sql, parameter);
    return hasil ?? null;
  }

  async ambilBanyak<T>(sql: string, parameter: NilaiBindSql[] = []): Promise<T[]> {
    const db = await this.ambilDb();
    return db.getAllAsync<T>(sql, parameter);
  }

  async jalankanDalamTransaksi<T>(tugas: () => Promise<T>): Promise<T> {
    const db = await this.ambilDb();
    let hasil!: T;
    await db.withExclusiveTransactionAsync(async () => {
      hasil = await tugas();
    });
    return hasil;
  }
}
