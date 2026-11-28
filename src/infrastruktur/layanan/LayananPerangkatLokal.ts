import * as Crypto from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Notifications from 'expo-notifications';
import * as Print from 'expo-print';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import { ProfilPengguna } from '../../domain/entitas/EntitasKeuangan';
import {
  ILayananEksporLaporan,
  ILayananKeamanan,
  ILayananNotifikasi,
  ILayananPenyimpananBerkas,
} from '../../aplikasi/layanan/AntarmukaLayanan';

const KUNCI_HASH_PIN = 'kastera_pin_sha256_hash';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class LayananKeamananPerangkat implements ILayananKeamanan {
  async hitungSha256(teks: string): Promise<string> {
    return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, teks);
  }

  async simpanPin(pin: string): Promise<void> {
    const hash = await this.hitungSha256(`kastera_garam_lokal:${pin}`);
    await SecureStore.setItemAsync(KUNCI_HASH_PIN, hash);
  }

  async verifikasiPin(pin: string): Promise<boolean> {
    const tersimpan = await SecureStore.getItemAsync(KUNCI_HASH_PIN);
    if (!tersimpan) {
      return true;
    }
    const kandidat = await this.hitungSha256(`kastera_garam_lokal:${pin}`);
    return kandidat === tersimpan;
  }

  async hapusPin(): Promise<void> {
    await SecureStore.deleteItemAsync(KUNCI_HASH_PIN);
  }

  async apakahPinTersimpan(): Promise<boolean> {
    const nilai = await SecureStore.getItemAsync(KUNCI_HASH_PIN);
    return Boolean(nilai);
  }
}

export class LayananPenyimpananBerkasLokal implements ILayananPenyimpananBerkas {
  private ambilDirektoriDokumen(): string {
    const dirDoc = (FileSystem as unknown as { documentDirectory?: string | null }).documentDirectory;
    const dirCache = (FileSystem as unknown as { cacheDirectory?: string | null }).cacheDirectory;
    return dirDoc ?? dirCache ?? '';
  }

  async simpanFotoBukti(uriSumber: string): Promise<string> {
    const direktoriDasar = this.ambilDirektoriDokumen();
    if (!direktoriDasar) {
      return uriSumber;
    }
    const folderBukti = `${direktoriDasar}bukti_transaksi/`;
    const info = await FileSystem.getInfoAsync(folderBukti);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(folderBukti, { intermediates: true });
    }
    const ekstensi = uriSumber.split('.').pop()?.split('?')[0] || 'jpg';
    const tujuan = `${folderBukti}kastera_bukti_${Date.now()}.${ekstensi}`;
    await FileSystem.copyAsync({ from: uriSumber, to: tujuan });
    return tujuan;
  }

  async hapusFotoBukti(uriBerkas: string | null): Promise<void> {
    if (!uriBerkas) {
      return;
    }
    try {
      const info = await FileSystem.getInfoAsync(uriBerkas);
      if (info.exists) {
        await FileSystem.deleteAsync(uriBerkas, { idempotent: true });
      }
    } catch {
      // Abaikan apabila berkas bukti sudah dihapus manual di sistem
    }
  }

  async eksporDanBagikanJson(kontenJson: string, namaBerkas: string): Promise<string> {
    const direktoriDasar = this.ambilDirektoriDokumen();
    const jalur = `${direktoriDasar}${namaBerkas}`;
    await FileSystem.writeAsStringAsync(jalur, kontenJson, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(jalur, {
        mimeType: 'application/json',
        dialogTitle: 'Simpan atau Bagikan Backup KasTera',
      });
    }
    return jalur;
  }

  async pilihDanBacaBerkasJson(): Promise<string | null> {
    const hasil = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
    });
    if (hasil.canceled || !hasil.assets || hasil.assets.length === 0) {
      return null;
    }
    return FileSystem.readAsStringAsync(hasil.assets[0].uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  }
}

export class LayananEksporLaporanLokal implements ILayananEksporLaporan {
  async eksporPdf(params: {
    judulLaporan: string;
    htmlKonten: string;
    namaBerkas: string;
  }): Promise<string> {
    const { uri } = await Print.printToFileAsync({ html: params.htmlKonten });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: params.judulLaporan,
      });
    }
    return uri;
  }

  async eksporCsv(params: { kontenCsv: string; namaBerkas: string }): Promise<string> {
    const dirDoc = (FileSystem as unknown as { documentDirectory?: string | null }).documentDirectory ?? '';
    const jalur = `${dirDoc}${params.namaBerkas}`;
    await FileSystem.writeAsStringAsync(jalur, params.kontenCsv, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(jalur, {
        mimeType: 'text/csv',
        dialogTitle: 'Ekspor Laporan CSV KasTera',
      });
    }
    return jalur;
  }
}

export class LayananNotifikasiLokal implements ILayananNotifikasi {
  async mintaIzinNotifikasi(): Promise<boolean> {
    try {
      const izinSekarang = await Notifications.getPermissionsAsync();
      if (izinSekarang.status === 'granted') {
        return true;
      }
      const permintaan = await Notifications.requestPermissionsAsync();
      return permintaan.status === 'granted';
    } catch {
      return false;
    }
  }

  async sinkronkanPengingat(params: {
    profil: ProfilPengguna;
    jumlahUtangJatuhTempo: number;
    jumlahAnggaranPeringatan: number;
  }): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!params.profil.notifikasiAktif) {
        return;
      }
      const diizinkan = await this.mintaIzinNotifikasi();
      if (!diizinkan) {
        return;
      }

      if (params.profil.pengingatHarianAktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'KasTera: Catat Transaksi Hari Ini',
            body: 'Luangkan satu menit untuk mencatat pemasukan dan pengeluaran Anda hari ini.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: 20,
            minute: 0,
          },
        });
      }

      if (params.profil.pengingatJatuhTempoAktif && params.jumlahUtangJatuhTempo > 0) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Pengingat Jatuh Tempo Utang/Piutang',
            body: `Ada ${params.jumlahUtangJatuhTempo} catatan utang/piutang yang jatuh tempo. Periksa menu Utang & Piutang.`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 10,
            repeats: false,
          },
        });
      }

      if (params.profil.peringatanAnggaranAktif && params.jumlahAnggaranPeringatan > 0) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Peringatan Batas Anggaran',
            body: `${params.jumlahAnggaranPeringatan} pos anggaran telah mendekati atau melewati batas bulan ini.`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 15,
            repeats: false,
          },
        });
      }

      if (params.profil.ringkasanBerkalaAktif) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Ringkasan Keuangan Mingguan KasTera',
            body: 'Tinjau laporan pemasukan dan pengeluaran pekan ini di halaman Laporan.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: 1,
            hour: 9,
            minute: 0,
          },
        });
      }
    } catch {
      // Jangan menggagalkan alur aplikasi apabila perangkat tidak mendukung penjadwalan alarm persis
    }
  }

  async kirimPeringatanSegera(judul: string, isi: string): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: judul, body: isi },
        trigger: null,
      });
    } catch {
      // Abaikan jika izin notifikasi ditolak oleh pengguna
    }
  }
}
