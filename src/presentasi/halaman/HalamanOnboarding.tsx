import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAFTAR_PERAN_PENGGUNA, PeranPengguna } from '../../domain/entitas/TipeUmum';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { InputTeksDaisy, KartuDaisy, LencanaDaisy, TombolDaisy } from '../komponen/KomponenDasarDaisy';
import { LogoKasTera } from '../komponen/LogoKasTera';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

const IKON_PERAN: Record<PeranPengguna, string> = {
  umkm: 'toko',
  pedagang: 'keranjang',
  ibu_rumah_tangga: 'beranda',
  mahasiswa: 'buku',
  karyawan: 'dompet',
  freelancer: 'proyek',
  keluarga: 'orang',
  pribadi: 'koin',
};

export const HalamanOnboarding: React.FC = () => {
  const { tema, selesaikanOnboarding } = useAplikasi();
  const insets = useSafeAreaInsets();

  const [namaPengguna, setNamaPengguna] = useState('');
  const [peranTerpilih, setPeranTerpilih] = useState<PeranPengguna>('umkm');
  const [muatContoh, setMuatContoh] = useState(false);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const infoPeranAktif = DAFTAR_PERAN_PENGGUNA.find((p) => p.kode === peranTerpilih);

  const tanganiMulai = async () => {
    try {
      setPesanError(null);
      if (!namaPengguna.trim()) {
        setPesanError('Tuliskan nama Anda atau nama usaha sebelum melanjutkan.');
        return;
      }
      setSedangSimpan(true);
      await selesaikanOnboarding({
        namaPengguna: namaPengguna.trim(),
        peran: peranTerpilih,
        muatContohSimulasi: muatContoh,
      });
    } catch (err) {
      setPesanError(err instanceof Error ? err.message : 'Gagal menyimpan profil awal.');
    } finally {
      setSedangSimpan(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: tema.base100 }}
    >
      <ScrollView
        contentContainerStyle={[
          gaya.konten,
          { paddingTop: Math.max(24, insets.top + 16), paddingBottom: Math.max(32, insets.bottom + 20) },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={gaya.kepalaMerek}>
          <LogoKasTera
            ukuran={52}
            warnaUtama={tema.primary}
            warnaAksen={tema.accent}
            warnaHalaman={tema.base200}
          />
          <View style={{ flex: 1 }}>
            <Text style={[gaya.namaMerek, { color: tema.primary, fontFamily: FONT_UI.tebal }]}>
              KasTera
            </Text>
            <Text style={[gaya.tagline, { color: tema.baseContentMuted, fontFamily: FONT_UI.sedang }]}>
              Catat. Kelola. Bertumbuh.
            </Text>
          </View>
        </View>

        <Text style={[gaya.judulUtama, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
          Siapkan buku kas sesuai kebutuhan Anda
        </Text>
        <Text style={[gaya.subjudul, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          Pilih peran utama agar dompet bawaan, pos kategori, dan modul pembukuan UMKM otomatis menyesuaikan.
        </Text>

        <InputTeksDaisy
          label="Nama Pengguna atau Nama Usaha"
          tema={tema}
          value={namaPengguna}
          onChangeText={setNamaPengguna}
          placeholder="Contoh: Warung Kopi Nusantara / Riana"
          wajib
          pesanError={pesanError ?? undefined}
          returnKeyType="done"
        />

        <Text style={[gaya.labelBagian, { color: tema.baseContent, fontFamily: FONT_UI.semiTebal }]}>
          Pilih Peran Keuangan Anda
        </Text>

        <View style={gaya.daftarPeran}>
          {DAFTAR_PERAN_PENGGUNA.map((item) => {
            const aktif = item.kode === peranTerpilih;
            return (
              <Pressable
                key={item.kode}
                accessibilityRole="radio"
                accessibilityState={{ selected: aktif }}
                accessibilityLabel={item.judul}
                onPress={() => setPeranTerpilih(item.kode)}
                style={({ pressed }) => [
                  gaya.kartuPeran,
                  {
                    backgroundColor: aktif ? tema.primary + '14' : tema.base200,
                    borderColor: aktif ? tema.primary : tema.base300,
                    borderWidth: aktif ? 2 : 1,
                    opacity: pressed ? 0.86 : 1,
                  },
                ]}
              >
                <View style={gaya.barisPeranAtas}>
                  <View
                    style={[
                      gaya.wadahIkonPeran,
                      { backgroundColor: aktif ? tema.primary : tema.base100 },
                    ]}
                  >
                    <IkonAplikasi
                      nama={IKON_PERAN[item.kode]}
                      ukuran={18}
                      warna={aktif ? tema.primaryContent : tema.baseContent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: tema.baseContent,
                        fontFamily: FONT_UI.tebal,
                        fontSize: 14.5,
                      }}
                    >
                      {item.judul}
                    </Text>
                    <Text
                      style={{
                        color: tema.baseContentMuted,
                        fontFamily: FONT_UI.reguler,
                        fontSize: 12.5,
                        marginTop: 2,
                      }}
                    >
                      {item.subjudul}
                    </Text>
                  </View>
                  {aktif ? <IkonAplikasi nama="centang" ukuran={20} warna={tema.primary} /> : null}
                </View>

                <View style={gaya.barisTagPeran}>
                  <LencanaDaisy
                    teks={item.fokusFitur}
                    tema={tema}
                    varian={item.aktifkanUmkmBawaan ? 'aksen' : 'netral'}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>

        <KartuDaisy tema={tema} latarSekunder style={gaya.kartuSimulasi}>
          <View style={gaya.barisSaklar}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                Muat Contoh Data Simulasi
              </Text>
              <Text
                style={{
                  color: tema.baseContentMuted,
                  fontFamily: FONT_UI.reguler,
                  fontSize: 12,
                  marginTop: 3,
                }}
              >
                Kosong secara bawaan agar laporan tetap bersih. Aktifkan hanya jika ingin mencoba contoh transaksi dan produk.
              </Text>
            </View>
            <Switch
              value={muatContoh}
              onValueChange={setMuatContoh}
              accessibilityLabel="Muat contoh data simulasi"
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>
        </KartuDaisy>

        {infoPeranAktif ? (
          <View style={gaya.ringkasanPilihan}>
            <IkonAplikasi nama="info" ukuran={16} warna={tema.info} />
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5, flex: 1 }}>
              Modul UMKM akan {infoPeranAktif.aktifkanUmkmBawaan ? 'aktif otomatis' : 'nonaktif (dapat diaktifkan kapan saja di Pengaturan)'}.
            </Text>
          </View>
        ) : null}

        <TombolDaisy
          judul="Simpan Peran & Masuk ke Beranda"
          onPress={tanganiMulai}
          tema={tema}
          varian="primer"
          ikonKiri="centang"
          sedangMemuat={sedangSimpan}
          penuh
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const gaya = StyleSheet.create({
  konten: {
    paddingHorizontal: 18,
  },
  kepalaMerek: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  namaMerek: {
    fontSize: 22,
  },
  tagline: {
    fontSize: 13,
  },
  judulUtama: {
    fontSize: 22,
    lineHeight: 29,
    marginBottom: 8,
  },
  subjudul: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  labelBagian: {
    fontSize: 14,
    marginBottom: 10,
  },
  daftarPeran: {
    gap: 10,
    marginBottom: 16,
  },
  kartuPeran: {
    borderRadius: SKALA_RADIUS.kartuKecil,
    padding: 14,
  },
  barisPeranAtas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  wadahIkonPeran: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisTagPeran: {
    marginTop: 10,
  },
  kartuSimulasi: {
    marginBottom: 14,
  },
  barisSaklar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ringkasanPilihan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
});
