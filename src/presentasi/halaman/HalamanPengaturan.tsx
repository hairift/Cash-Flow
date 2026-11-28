import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  DAFTAR_PERAN_PENGGUNA,
  JenisPenggunaan,
  PeranPengguna,
} from '../../domain/entitas/TipeUmum';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import {
  DropdownPemilihDaisy,
  InputTeksDaisy,
  KartuDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI } from '../tema/temaDaisy';

export const HalamanPengaturan: React.FC = () => {
  const {
    tema,
    kontainer,
    profilAktif,
    daftarProfil,
    perbaruiProfilAktif,
    gantiProfilAktif,
    selesaikanOnboarding,
  } = useAplikasi();
  const navigasi = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [sheetPin, setSheetPin] = useState(false);
  const [pinBaru, setPinBaru] = useState('');
  const [sheetProfilBaru, setSheetProfilBaru] = useState(false);
  const [namaProfilBaru, setNamaProfilBaru] = useState('');
  const [peranProfilBaru, setPeranProfilBaru] = useState<PeranPengguna>('pribadi');
  const [namaEdit, setNamaEdit] = useState(profilAktif?.namaPengguna ?? '');
  const [sheetNama, setSheetNama] = useState(false);

  if (!profilAktif) {
    return null;
  }

  const simpanPin = async () => {
    if (!kontainer) {
      return;
    }
    if (!/^\d{4,6}$/.test(pinBaru)) {
      Alert.alert('PIN Tidak Valid', 'PIN harus terdiri dari 4 hingga 6 angka.');
      return;
    }
    await kontainer.layananKeamanan.simpanPin(pinBaru);
    await perbaruiProfilAktif({ pinAktif: true });
    setPinBaru('');
    setSheetPin(false);
    Alert.alert('PIN Aktif', 'Kunci PIN berhasil disimpan aman di perangkat.');
  };

  const nonaktifkanPin = async () => {
    if (!kontainer) {
      return;
    }
    await kontainer.layananKeamanan.hapusPin();
    await perbaruiProfilAktif({ pinAktif: false });
    setSheetPin(false);
  };

  const buatProfilTambahan = async () => {
    if (!namaProfilBaru.trim()) {
      return;
    }
    await selesaikanOnboarding({
      namaPengguna: namaProfilBaru.trim(),
      peran: peranProfilBaru,
      muatContohSimulasi: false,
    });
    setNamaProfilBaru('');
    setSheetProfilBaru(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(14, insets.top + 8),
          paddingHorizontal: 16,
          paddingBottom: 34,
        }}
      >
        <Text style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
          Pengaturan
        </Text>
        <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, marginBottom: 14 }}>
          Profil pengguna, tampilan tema, modul UMKM, keamanan, dan cadangan data
        </Text>

        {/* Profil & Multi-Profil */}
        <KartuDaisy tema={tema} style={{ marginBottom: 12 }}>
          <View style={gaya.barisAntara}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 16 }}>
                {profilAktif.namaPengguna}
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5, marginTop: 2 }}>
                {DAFTAR_PERAN_PENGGUNA.find((p) => p.kode === profilAktif.peran)?.judul}
              </Text>
            </View>
            <TombolDaisy
              judul="Ubah Nama"
              onPress={() => {
                setNamaEdit(profilAktif.namaPengguna);
                setSheetNama(true);
              }}
              tema={tema}
              varian="hantu"
              ukuranKecil
            />
          </View>

          <View style={{ marginTop: 12 }}>
            <DropdownPemilihDaisy
              label="Jenis Penggunaan"
              tema={tema}
              nilaiTerpilih={profilAktif.jenisPenggunaan}
              onPilih={(v) => perbaruiProfilAktif({ jenisPenggunaan: v as JenisPenggunaan })}
              opsi={[
                { nilai: 'pribadi', judul: 'Penggunaan Pribadi' },
                { nilai: 'keluarga', judul: 'Keuangan Keluarga' },
                { nilai: 'usaha', judul: 'Usaha / UMKM' },
              ]}
            />
            <DropdownPemilihDaisy
              label="Peran Pengguna"
              tema={tema}
              nilaiTerpilih={profilAktif.peran}
              onPilih={(v) => {
                const peran = v as PeranPengguna;
                const info = DAFTAR_PERAN_PENGGUNA.find((p) => p.kode === peran);
                perbaruiProfilAktif({
                  peran,
                  jenisPenggunaan: info?.jenisPenggunaanBawaan ?? profilAktif.jenisPenggunaan,
                });
              }}
              opsi={DAFTAR_PERAN_PENGGUNA.map((p) => ({
                nilai: p.kode,
                judul: p.judul,
                subjudul: p.fokusFitur,
              }))}
            />
          </View>

          {daftarProfil.length > 1 ? (
            <DropdownPemilihDaisy
              label={`Ganti Profil Keuangan (${daftarProfil.length} profil)`}
              tema={tema}
              nilaiTerpilih={profilAktif.id}
              onPilih={gantiProfilAktif}
              opsi={daftarProfil.map((p) => ({
                nilai: p.id,
                judul: p.namaPengguna,
                subjudul: p.peran.toUpperCase(),
              }))}
            />
          ) : null}
          <TombolDaisy
            judul="Tambah Profil Keuangan Baru"
            onPress={() => setSheetProfilBaru(true)}
            tema={tema}
            varian="garis"
            ikonKiri="orang"
            ukuranKecil
          />
        </KartuDaisy>

        {/* Tampilan & Regional */}
        <KartuDaisy tema={tema} latarSekunder style={{ marginBottom: 12, gap: 12 }}>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
            Tampilan & Format Lokal
          </Text>
          <View style={gaya.barisSaklar}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                Tema Gelap (Dark Mode)
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Saat ini aktif: {profilAktif.tema === 'gelap' ? 'Tema Gelap' : 'Tema Terang Kertas Hangat'}
              </Text>
            </View>
            <Switch
              value={profilAktif.tema === 'gelap'}
              onValueChange={(gelap) => perbaruiProfilAktif({ tema: gelap ? 'gelap' : 'terang' })}
              accessibilityLabel="Toggle tema gelap"
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>

          <View style={gaya.barisSaklar}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                Aktifkan Modul Pembukuan UMKM
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Menampilkan penjualan, stok, HPP, dan laporan laba rugi usaha.
              </Text>
            </View>
            <Switch
              value={profilAktif.modulUmkmAktif}
              onValueChange={(aktif) => perbaruiProfilAktif({ modulUmkmAktif: aktif })}
              accessibilityLabel="Aktifkan modul UMKM"
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>

          <View style={gaya.barisInfo}>
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13 }}>
              Mata Uang Aktif
            </Text>
            <LencanaDaisy teks="Rupiah Indonesia (IDR / Rp)" tema={tema} />
          </View>
          <View style={gaya.barisInfo}>
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13 }}>
              Format Tanggal
            </Text>
            <LencanaDaisy teks="DD MMMM YYYY (Indonesia)" tema={tema} />
          </View>
        </KartuDaisy>

        {/* Privasi & Keamanan */}
        <KartuDaisy tema={tema} latarSekunder style={{ marginBottom: 12, gap: 12 }}>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
            Privasi & Keamanan
          </Text>
          <View style={gaya.barisSaklar}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                Sembunyikan Nominal Saldo
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Menyamarkan angka saldo menjadi Rp •••••• di seluruh layar.
              </Text>
            </View>
            <Switch
              value={profilAktif.sembunyikanSaldo}
              onValueChange={(v) => perbaruiProfilAktif({ sembunyikanSaldo: v })}
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>

          <TombolDaisy
            judul={profilAktif.pinAktif ? 'Kelola / Matikan PIN Keamanan' : 'Pasang Kunci PIN Aplikasi'}
            onPress={() => setSheetPin(true)}
            tema={tema}
            varian="hantu"
            ikonKiri="kunci"
            ukuranKecil
          />
        </KartuDaisy>

        {/* Pengaturan Notifikasi */}
        <KartuDaisy tema={tema} latarSekunder style={{ marginBottom: 12, gap: 10 }}>
          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
            Pengingat & Notifikasi
          </Text>
          {[
            { kunci: 'notifikasiAktif', label: 'Aktifkan Notifikasi Aplikasi' },
            { kunci: 'pengingatHarianAktif', label: 'Pengingat Pencatatan Harian (20:00)' },
            { kunci: 'pengingatJatuhTempoAktif', label: 'Pengingat Jatuh Tempo Utang & Piutang' },
            { kunci: 'peringatanAnggaranAktif', label: 'Peringatan Batas Anggaran' },
            { kunci: 'ringkasanBerkalaAktif', label: 'Ringkasan Keuangan Mingguan' },
          ].map((item) => (
            <View key={item.kunci} style={gaya.barisSaklar}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.reguler, fontSize: 13.5, flex: 1 }}>
                {item.label}
              </Text>
              <Switch
                value={Boolean((profilAktif as any)[item.kunci])}
                onValueChange={(val) => perbaruiProfilAktif({ [item.kunci]: val } as any)}
                trackColor={{ false: tema.base300, true: tema.primary }}
                thumbColor={tema.base100}
              />
            </View>
          ))}
        </KartuDaisy>

        {/* Tautan Halaman Pengelolaan */}
        <View style={{ gap: 8 }}>
          {[
            { judul: 'Backup & Restore Data Lokal', sub: 'Ekspor JSON tervalidasi checksum & muat contoh simulasi', ikon: 'cadangan', rute: 'HalamanBackupRestore' },
            { judul: 'Manajemen Dompet & Transfer', sub: 'Kelola dompet tunai, rekening, e-wallet, dan dompet usaha', ikon: 'dompet', rute: 'HalamanDompet' },
            { judul: 'Manajemen Kategori', sub: 'Tambah, ubah, dan atur warna serta ikon kategori', ikon: 'tag', rute: 'HalamanKategori' },
            { judul: 'Tentang KasTera & Lisensi GPL-3.0', sub: 'Informasi aplikasi, pustaka pihak ketiga, dan repository', ikon: 'info', rute: 'HalamanTentang' },
          ].map((menu) => (
            <Pressable
              key={menu.rute}
              accessibilityRole="button"
              onPress={() => navigasi.navigate(menu.rute)}
              style={({ pressed }) => [
                gaya.barisMenu,
                {
                  backgroundColor: tema.base200,
                  borderColor: tema.base300,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <View style={[gaya.kotakIkonMenu, { backgroundColor: tema.primary + '18' }]}>
                <IkonAplikasi nama={menu.ikon} ukuran={18} warna={tema.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                  {menu.judul}
                </Text>
                <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                  {menu.sub}
                </Text>
              </View>
              <IkonAplikasi nama="panah_kanan" ukuran={18} warna={tema.baseContentMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <LembarBawahDaisy terbuka={sheetPin} onTutup={() => setSheetPin(false)} judul="Keamanan PIN Aplikasi" tema={tema}>
        <InputTeksDaisy
          label="Masukkan PIN Baru (4-6 Angka)"
          tema={tema}
          value={pinBaru}
          onChangeText={(t) => setPinBaru(t.replace(/[^\d]/g, '').slice(0, 6))}
          keyboardType="number-pad"
          secureTextEntry
          placeholder="1234"
        />
        <TombolDaisy judul="Simpan PIN Keamanan" onPress={simpanPin} tema={tema} penuh />
        {profilAktif.pinAktif ? (
          <TombolDaisy
            judul="Matikan Kunci PIN"
            onPress={nonaktifkanPin}
            tema={tema}
            varian="bahaya"
            penuh
            style={{ marginTop: 10 }}
          />
        ) : null}
      </LembarBawahDaisy>

      <LembarBawahDaisy terbuka={sheetNama} onTutup={() => setSheetNama(false)} judul="Ubah Nama Profil" tema={tema}>
        <InputTeksDaisy label="Nama Pengguna / Usaha" tema={tema} value={namaEdit} onChangeText={setNamaEdit} wajib />
        <TombolDaisy
          judul="Simpan Nama"
          onPress={async () => {
            await perbaruiProfilAktif({ namaPengguna: namaEdit });
            setSheetNama(false);
          }}
          tema={tema}
          penuh
        />
      </LembarBawahDaisy>

      <LembarBawahDaisy terbuka={sheetProfilBaru} onTutup={() => setSheetProfilBaru(false)} judul="Tambah Profil Baru" tema={tema}>
        <InputTeksDaisy
          label="Nama Profil Keuangan Baru"
          tema={tema}
          value={namaProfilBaru}
          onChangeText={setNamaProfilBaru}
          placeholder="Contoh: Usaha Laundry, Keuangan Keluarga"
          wajib
        />
        <DropdownPemilihDaisy
          label="Peran Profil"
          tema={tema}
          nilaiTerpilih={peranProfilBaru}
          onPilih={(v) => setPeranProfilBaru(v as PeranPengguna)}
          opsi={DAFTAR_PERAN_PENGGUNA.map((p) => ({ nilai: p.kode, judul: p.judul }))}
        />
        <TombolDaisy judul="Buat Profil" onPress={buatProfilTambahan} tema={tema} penuh />
      </LembarBawahDaisy>
    </View>
  );
};

const gaya = StyleSheet.create({
  judul: { fontSize: 22, marginBottom: 4 },
  barisAntara: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  barisSaklar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barisInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  barisMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 62,
  },
  kotakIkonMenu: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
