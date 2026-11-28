import { SKEMA_TABEL_V1, VERSI_SKEMA_SAAT_INI } from './SkemaDatabase';

export type NilaiBindSql = string | number | null;

export interface IDriverSqlite {
  jalankanEksekusi(sql: string, parameter?: NilaiBindSql[]): Promise<void>;
  ambilSatu<T>(sql: string, parameter?: NilaiBindSql[]): Promise<T | null>;
  ambilBanyak<T>(sql: string, parameter?: NilaiBindSql[]): Promise<T[]>;
  jalankanDalamTransaksi<T>(tugas: () => Promise<T>): Promise<T>;
}

export class KesalahanDatabase extends Error {
  constructor(pesan: string, public readonly penyebab?: unknown) {
    super(pesan);
    this.name = 'KesalahanDatabase';
  }
}

/**
 * Menjalankan inisialisasi skema serta migrasi database versi berjenjang secara idempoten.
 */
export async function inisialisasiDanMigrasiDatabase(driver: IDriverSqlite): Promise<void> {
  try {
    await driver.jalankanEksekusi('PRAGMA foreign_keys = ON;');

    await driver.jalankanDalamTransaksi(async () => {
      for (const pernyataanDdl of SKEMA_TABEL_V1) {
        await driver.jalankanEksekusi(pernyataanDdl);
      }

      const versiAda = await driver.ambilSatu<{ versi: number }>(
        'SELECT MAX(versi) AS versi FROM versi_skema;',
      );

      if (!versiAda || versiAda.versi === null || versiAda.versi < VERSI_SKEMA_SAAT_INI) {
        await driver.jalankanEksekusi(
          'INSERT OR REPLACE INTO versi_skema (versi, diterapkan_pada) VALUES (?, ?);',
          [VERSI_SKEMA_SAAT_INI, new Date().toISOString()],
        );
      }
    });
  } catch (galat) {
    throw new KesalahanDatabase('Gagal menginisialisasi struktur database lokal.', galat);
  }
}
