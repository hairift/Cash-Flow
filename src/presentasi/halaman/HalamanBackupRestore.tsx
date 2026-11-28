import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { VERSI_SKEMA_BACKUP } from '../../aplikasi/kasusPenggunaan/KasusPenggunaanBackupRestore';
import { isiDataAwalBerdasarkanPeran } from '../../infrastruktur/database/DataAwalPeran';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import {
  DialogKonfirmasiDaisy,
  KartuDaisy,
  KepalaHalamanDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI } from '../tema/temaDaisy';

export const HalamanBackupRestore: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const navigasi = useNavigation<any>();

  const [sedangProses, setSedangProses] = useState(false);
  const [infoTerakhir, setInfoTerakhir] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  const [kandidatRestore, setKandidatRestore] = useState<{
    jsonMentah: string;
    ringkasan: { dibuatPada: string; jumlahProfil: number; jumlahDompet: number; jumlahTransaksi: number };
  } | null>(null);

  const jalankanEksporBackup = async () => {
    if (!kontainer) {
      return;
    }
    try {
      setGalat(null);
      setSedangProses(true);
      const hasil = await kontainer.kasusBackupRestore.eksporDanBagikanBackup();
      setInfoTerakhir(
        `Backup skema v${VERSI_SKEMA_BACKUP} berhasil dibuat (${hasil.jumlahBaris} baris data). Lokasi: ${hasil.lokasiBerkas}`,
      );
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal membuat berkas backup.');
    } finally {
      setSedangProses(false);
    }
  };

  const pilihBerkasUntukRestore = async () => {
    if (!kontainer) {
      return;
    }
    try {
      setGalat(null);
      setSedangProses(true);
      const hasil = await kontainer.kasusBackupRestore.pilihDanValidasiBerkasBackup();
      if (hasil) {
        setKandidatRestore(hasil);
      }
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Berkas backup gagal divalidasi.');
    } finally {
      setSedangProses(false);
    }
  };

  const konfirmasiPulihkan = async () => {
    if (!kontainer || !kandidatRestore) {
      return;
    }
    try {
      setSedangProses(true);
      const hasil = await kontainer.kasusBackupRestore.pulihkanDariJson(kandidatRestore.jsonMentah);
      setKandidatRestore(null);
      await segarkanAplikasi();
      setInfoTerakhir(
        `Pemulihan selesai secara atomik. ${hasil.jumlahTransaksiDipulihkan} transaksi berhasil dipulihkan.`,
      );
    } catch (err) {
      setKandidatRestore(null);
      setGalat(err instanceof Error ? err.message : 'Pemulihan data gagal.');
    } finally {
      setSedangProses(false);
    }
  };

  const muatContohSimulasi = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setSedangProses(true);
      await isiDataAwalBerdasarkanPeran({
        profil: profilAktif,
        muatContohSimulasi: true,
        repoDompet: kontainer.repoDompet,
        repoKategori: kontainer.repoKategori,
        repoTransaksi: kontainer.repoTransaksi,
        repoAnggaran: kontainer.repoAnggaran,
        repoUtang: kontainer.repoUtang,
        repoUmkm: kontainer.repoUmkm,
        repoTambahan: kontainer.repoTambahan,
      });
      await segarkanAplikasi();
      Alert.alert('Data Simulasi Dimuat', 'Contoh transaksi, anggaran, piutang, dan produk UMKM telah ditambahkan.');
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat contoh data.');
    } finally {
      setSedangProses(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Backup & Restore Data"
        subjudul={`Skema JSON v${VERSI_SKEMA_BACKUP} dengan validasi SHA-256`}
        tema={tema}
        onKembali={() => navigasi.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <KartuDaisy tema={tema}>
          <LencanaDaisy teks="100% Offline & Terenkripsi Checksum" tema={tema} varian="sukses" ikon="centang" />
          <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
            Cadangkan Data Lokal (Export Backup)
          </Text>
          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, lineHeight: 19, marginBottom: 14 }}>
            Seluruh profil, dompet, transaksi, anggaran, utang/piutang, dan pembukuan UMKM diekspor ke berkas JSON berskema lengkap agar mudah disimpan atau dipindahkan ke perangkat lain tanpa akun cloud.
          </Text>
          <TombolDaisy
            judul="Buat & Bagikan Berkas Backup JSON"
            onPress={jalankanEksporBackup}
            tema={tema}
            varian="primer"
            ikonKiri="ekspor"
            sedangMemuat={sedangProses}
            penuh
          />
        </KartuDaisy>

        <KartuDaisy tema={tema} latarSekunder>
          <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
            Pulihkan Data (Import & Restore)
          </Text>
          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, lineHeight: 19, marginBottom: 14 }}>
            Sistem memverifikasi versi skema serta checksum SHA-256 terlebih dahulu sebelum menyentuh database aktif, lalu memulihkan data dalam satu transaksi SQLite atomik agar data tidak rusak.
          </Text>
          <TombolDaisy
            judul="Pilih Berkas Backup untuk Dipulihkan"
            onPress={pilihBerkasUntukRestore}
            tema={tema}
            varian="sekunder"
            ikonKiri="cadangan"
            sedangMemuat={sedangProses}
            penuh
          />
        </KartuDaisy>

        {infoTerakhir ? (
          <KartuDaisy tema={tema} style={{ backgroundColor: tema.successSoft, borderColor: tema.success }}>
            <Text style={{ color: tema.successContent, fontFamily: FONT_UI.sedang, fontSize: 13 }}>
              {infoTerakhir}
            </Text>
          </KartuDaisy>
        ) : null}

        {galat ? (
          <KartuDaisy tema={tema} style={{ backgroundColor: tema.errorSoft, borderColor: tema.error }}>
            <Text style={{ color: tema.errorContent, fontFamily: FONT_UI.sedang, fontSize: 13 }}>
              {galat}
            </Text>
          </KartuDaisy>
        ) : null}

        <KartuDaisy tema={tema} latarSekunder>
          <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
            Alat Uji & Simulasi
          </Text>
          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5, marginBottom: 10 }}>
            Tambahkan contoh dompet dan transaksi simulasi ke profil aktif untuk menjelajahi grafik, laporan, dan pembukuan UMKM.
          </Text>
          <TombolDaisy
            judul="Muat Contoh Data Simulasi"
            onPress={muatContohSimulasi}
            tema={tema}
            varian="garis"
            ukuranKecil
            sedangMemuat={sedangProses}
          />
        </KartuDaisy>
      </ScrollView>

      <DialogKonfirmasiDaisy
        terbuka={Boolean(kandidatRestore)}
        judul="Konfirmasi Pemulihan Backup"
        pesan={
          kandidatRestore
            ? `Berkas backup sah (${kandidatRestore.ringkasan.jumlahProfil} profil, ${kandidatRestore.ringkasan.jumlahDompet} dompet, ${kandidatRestore.ringkasan.jumlahTransaksi} transaksi). Data aktif saat ini akan diganti seluruhnya. Lanjutkan?`
            : ''
        }
        labelSetuju="Ya, Pulihkan Data"
        bahaya
        sedangProses={sedangProses}
        onSetuju={konfirmasiPulihkan}
        onBatal={() => setKandidatRestore(null)}
        tema={tema}
      />
    </View>
  );
};

const gaya = StyleSheet.create({
  judulBagian: { fontSize: 16, marginTop: 10, marginBottom: 6 },
});
