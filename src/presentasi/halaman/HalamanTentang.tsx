import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import {
  KartuDaisy,
  KepalaHalamanDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { LogoKasTera } from '../komponen/LogoKasTera';
import { FONT_UI } from '../tema/temaDaisy';

const PUSTAKA_PIHAK_KETIGA = [
  { nama: 'React Native (0.88.1)', lisensi: 'MIT' },
  { nama: 'Expo SDK (58.x) & Expo SQLite', lisensi: 'MIT' },
  { nama: 'React Navigation (v7)', lisensi: 'MIT' },
  { nama: 'decimal.js', lisensi: 'MIT' },
  { nama: 'react-native-svg', lisensi: 'MIT' },
  { nama: 'Plus Jakarta Sans & IBM Plex Mono', lisensi: 'SIL OFL 1.1' },
];

export const HalamanTentang: React.FC = () => {
  const { tema } = useAplikasi();
  const navigasi = useNavigation<any>();

  const bukaTautan = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Tentang Aplikasi"
        tema={tema}
        onKembali={() => navigasi.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <KartuDaisy tema={tema} style={{ alignItems: 'center', paddingVertical: 22 }}>
          <LogoKasTera
            ukuran={68}
            warnaUtama={tema.primary}
            warnaAksen={tema.accent}
            warnaHalaman={tema.base200}
          />
          <Text style={[gaya.namaAplikasi, { color: tema.primary, fontFamily: FONT_UI.tebal }]}>
            KasTera
          </Text>
          <Text style={{ color: tema.accent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5 }}>
            Catat. Kelola. Bertumbuh.
          </Text>
          <Text style={[gaya.deskripsi, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
            Aplikasi pencatatan dan pengelolaan keuangan untuk kebutuhan pribadi, keluarga, dan UMKM.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <LencanaDaisy teks="Versi 1.0.0" tema={tema} varian="info" />
            <LencanaDaisy teks="GNU GPL-3.0" tema={tema} varian="sukses" />
          </View>
        </KartuDaisy>

        <KartuDaisy tema={tema} latarSekunder style={{ gap: 10 }}>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
            Informasi Pengembang & Repository
          </Text>
          {[
            { label: 'Nama Aplikasi', nilai: 'KasTera (Repository: Cash-Flow)' },
            { label: 'Pemilik & Pengembang', nilai: 'hairift (github.com/hairift)' },
            { label: 'Tahun Pengembangan', nilai: '2026' },
            { label: 'Lisensi Open Source', nilai: 'GNU General Public License v3.0 (GPL-3.0)' },
          ].map((baris) => (
            <View key={baris.label} style={[gaya.barisInfo, { borderBottomColor: tema.base300 }]}>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                {baris.label}
              </Text>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, marginTop: 2 }}>
                {baris.nilai}
              </Text>
            </View>
          ))}

          <View style={{ gap: 8, marginTop: 6 }}>
            <TombolDaisy
              judul="Buka Repository GitHub"
              onPress={() => bukaTautan('https://github.com/hairift/Cash-Flow')}
              tema={tema}
              varian="primer"
              ukuranKecil
            />
            <TombolDaisy
              judul="Lihat Teks Lisensi GPL-3.0"
              onPress={() => bukaTautan('https://github.com/hairift/Cash-Flow/blob/main/LICENSE')}
              tema={tema}
              varian="garis"
              ukuranKecil
            />
            <TombolDaisy
              judul="Baca Dokumentasi Lengkap"
              onPress={() => bukaTautan('https://github.com/hairift/Cash-Flow#readme')}
              tema={tema}
              varian="hantu"
              ukuranKecil
            />
          </View>
        </KartuDaisy>

        <KartuDaisy tema={tema}>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 6 }}>
            Ketentuan Sumber Terbuka (GPL-3.0)
          </Text>
          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, lineHeight: 19 }}>
            Perangkat lunak ini merupakan perangkat lunak bebas: Anda dapat mendistribusikan ulang dan/atau memodifikasinya di bawah ketentuan GNU General Public License versi 3 yang diterbitkan oleh Free Software Foundation. Kode sumber lengkap tersedia publik pada repository resmi GitHub.
          </Text>
        </KartuDaisy>

        <KartuDaisy tema={tema} latarSekunder>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 8 }}>
            Daftar Pustaka Pihak Ketiga
          </Text>
          {PUSTAKA_PIHAK_KETIGA.map((lib) => (
            <View key={lib.nama} style={[gaya.barisPustaka, { borderBottomColor: tema.base300 }]}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.sedang, fontSize: 13, flex: 1 }}>
                {lib.nama}
              </Text>
              <LencanaDaisy teks={lib.lisensi} tema={tema} />
            </View>
          ))}
        </KartuDaisy>
      </ScrollView>
    </View>
  );
};

const gaya = StyleSheet.create({
  namaAplikasi: { fontSize: 24, marginTop: 12 },
  deskripsi: { fontSize: 13.5, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  barisInfo: { paddingBottom: 8, borderBottomWidth: 1 },
  barisPustaka: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
});
