import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Kategori } from '../../domain/entitas/EntitasKeuangan';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useDompetKategoriViewModel } from '../viewmodel/useDompetKategoriViewModel';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DialogKonfirmasiDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KepalaHalamanDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

const PILIHAN_IKON_KATEGORI = [
  'toko', 'dompet', 'grafik', 'koin', 'hadiah', 'piutang', 'proyek',
  'keranjang', 'makanan', 'transport', 'listrik', 'internet', 'buku',
  'kesehatan', 'operasional', 'kotak', 'orang', 'gedung', 'utang',
  'hiburan', 'donasi', 'tag',
];

const PILIHAN_WARNA_KATEGORI = [
  '#145340', '#156E4B', '#2C4C54', '#1F5E87', '#A84414', '#9A5B13', '#B32E2E', '#4D5B56',
];

export const HalamanKategori: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useDompetKategoriViewModel();
  const navigasi = useNavigation<any>();

  const [tabJenis, setTabJenis] = useState<'pengeluaran' | 'pemasukan'>('pengeluaran');
  const [sheetTerbuka, setSheetTerbuka] = useState(false);
  const [kategoriEdit, setKategoriEdit] = useState<Kategori | null>(null);
  const [nama, setNama] = useState('');
  const [ikon, setIkon] = useState('tag');
  const [warna, setWarna] = useState('#145340');
  const [galatForm, setGalatForm] = useState<string | null>(null);
  const [galatUmum, setGalatUmum] = useState<string | null>(null);

  const [dialogHapus, setDialogHapus] = useState<Kategori | null>(null);
  const [konfirmasiRiwayat, setKonfirmasiRiwayat] = useState<string | null>(null);

  const daftarTampil = vm.daftarKategori.filter((k) => k.jenis === tabJenis);

  const bukaTambah = () => {
    setKategoriEdit(null);
    setNama('');
    setIkon(tabJenis === 'pemasukan' ? 'koin' : 'tag');
    setWarna(tabJenis === 'pemasukan' ? '#145340' : '#A84414');
    setGalatForm(null);
    setSheetTerbuka(true);
  };

  const bukaUbah = (k: Kategori) => {
    setKategoriEdit(k);
    setNama(k.nama);
    setIkon(k.ikon);
    setWarna(k.warna);
    setGalatForm(null);
    setSheetTerbuka(true);
  };

  const simpanKategori = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatForm(null);
      if (kategoriEdit) {
        await kontainer.kasusDompetKategori.ubahKategori({
          idKategori: kategoriEdit.id,
          nama,
          ikon,
          warna,
        });
      } else {
        await kontainer.kasusDompetKategori.buatKategori({
          idProfil: profilAktif.id,
          nama,
          jenis: tabJenis,
          ikon,
          warna,
        });
      }
      setSheetTerbuka(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menyimpan kategori.');
    }
  };

  const prosesHapus = async (paksaDenganRiwayat: boolean) => {
    if (!kontainer || !dialogHapus) {
      return;
    }
    try {
      setGalatUmum(null);
      await kontainer.kasusDompetKategori.hapusKategori(dialogHapus.id, paksaDenganRiwayat);
      setDialogHapus(null);
      setKonfirmasiRiwayat(null);
      await segarkanAplikasi();
    } catch (err) {
      const pesan = err instanceof Error ? err.message : 'Gagal menghapus kategori.';
      if (pesan.includes('Konfirmasi penghapusan')) {
        setKonfirmasiRiwayat(pesan);
      } else {
        setDialogHapus(null);
        setKonfirmasiRiwayat(null);
        setGalatUmum(pesan);
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Manajemen Kategori"
        subjudul="Riwayat transaksi lama tetap aman jika kategori diubah"
        tema={tema}
        onKembali={() => navigasi.goBack()}
        kanan={
          <TombolDaisy
            judul="Tambah"
            onPress={bukaTambah}
            tema={tema}
            ikonKiri="tambah"
            ukuranKecil
          />
        }
      />

      <View style={gaya.barisTab}>
        {(['pengeluaran', 'pemasukan'] as const).map((j) => {
          const aktif = tabJenis === j;
          return (
            <Pressable
              key={j}
              accessibilityRole="tab"
              accessibilityState={{ selected: aktif }}
              onPress={() => setTabJenis(j)}
              style={[
                gaya.tab,
                {
                  backgroundColor: aktif ? tema.primary : tema.base200,
                  borderColor: aktif ? tema.primary : tema.base300,
                },
              ]}
            >
              <Text
                style={{
                  color: aktif ? tema.primaryContent : tema.baseContent,
                  fontFamily: FONT_UI.semiTebal,
                  fontSize: 13.5,
                }}
              >
                {j === 'pengeluaran' ? 'Kategori Pengeluaran' : 'Kategori Pemasukan'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat kategori..." />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {galatUmum ? (
            <KartuDaisy tema={tema} style={{ backgroundColor: tema.errorSoft, borderColor: tema.error, marginBottom: 12 }}>
              <Text style={{ color: tema.errorContent, fontFamily: FONT_UI.sedang, fontSize: 13 }}>
                {galatUmum}
              </Text>
            </KartuDaisy>
          ) : null}

          {daftarTampil.map((k) => (
            <KartuDaisy key={k.id} tema={tema} latarSekunder style={{ marginBottom: 8 }}>
              <View style={gaya.barisItem}>
                <View style={[gaya.kotakIkon, { backgroundColor: k.warna + '20' }]}>
                  <IkonAplikasi nama={k.ikon} ukuran={20} warna={k.warna} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14.5 }}>
                    {k.nama}
                  </Text>
                  <View style={{ marginTop: 4 }}>
                    <LencanaDaisy
                      teks={k.bawaan ? 'Kategori Bawaan' : 'Kustom'}
                      tema={tema}
                      varian={k.bawaan ? 'netral' : 'info'}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Ubah kategori ${k.nama}`}
                    onPress={() => bukaUbah(k)}
                    style={[gaya.tombolKecil, { backgroundColor: tema.base100, borderColor: tema.base300 }]}
                  >
                    <IkonAplikasi nama="ubah" ukuran={16} warna={tema.baseContent} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus kategori ${k.nama}`}
                    onPress={() => {
                      setKonfirmasiRiwayat(null);
                      setDialogHapus(k);
                    }}
                    style={[gaya.tombolKecil, { backgroundColor: tema.errorSoft, borderColor: tema.error }]}
                  >
                    <IkonAplikasi nama="hapus" ukuran={16} warna={tema.errorContent} />
                  </Pressable>
                </View>
              </View>
            </KartuDaisy>
          ))}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetTerbuka}
        onTutup={() => setSheetTerbuka(false)}
        judul={kategoriEdit ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? (
            <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 8 }}>
              {galatForm}
            </Text>
          ) : null}
          <InputTeksDaisy
            label="Nama Kategori"
            tema={tema}
            value={nama}
            onChangeText={setNama}
            placeholder="Contoh: Langganan Software, Bahan Baku"
            wajib
          />

          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, marginBottom: 8 }}>
            Pilih Warna Kategori
          </Text>
          <View style={gaya.gridWarna}>
            {PILIHAN_WARNA_KATEGORI.map((w) => {
              const aktif = warna === w;
              return (
                <Pressable
                  key={w}
                  accessibilityRole="button"
                  accessibilityLabel={`Pilih warna ${w}`}
                  onPress={() => setWarna(w)}
                  style={[
                    gaya.bulatWarna,
                    {
                      backgroundColor: w,
                      borderWidth: aktif ? 3 : 1,
                      borderColor: aktif ? tema.baseContent : tema.base300,
                    },
                  ]}
                >
                  {aktif ? <IkonAplikasi nama="centang" ukuran={16} warna="#F7F5EF" /> : null}
                </Pressable>
              );
            })}
          </View>

          <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, marginBottom: 8 }}>
            Pilih Ikon Kategori
          </Text>
          <View style={gaya.gridIkon}>
            {PILIHAN_IKON_KATEGORI.map((ik) => {
              const aktif = ikon === ik;
              return (
                <Pressable
                  key={ik}
                  accessibilityRole="button"
                  accessibilityLabel={`Pilih ikon ${ik}`}
                  onPress={() => setIkon(ik)}
                  style={[
                    gaya.kotakPilihIkon,
                    {
                      backgroundColor: aktif ? warna + '26' : tema.base200,
                      borderColor: aktif ? warna : tema.base300,
                      borderWidth: aktif ? 2 : 1,
                    },
                  ]}
                >
                  <IkonAplikasi nama={ik} ukuran={18} warna={aktif ? warna : tema.baseContent} />
                </Pressable>
              );
            })}
          </View>

          <TombolDaisy judul="Simpan Kategori" onPress={simpanKategori} tema={tema} penuh style={{ marginTop: 14 }} />
        </ScrollView>
      </LembarBawahDaisy>

      <DialogKonfirmasiDaisy
        terbuka={Boolean(dialogHapus)}
        judul="Hapus Kategori?"
        pesan={
          konfirmasiRiwayat ??
          `Yakin ingin menghapus kategori "${dialogHapus?.nama ?? ''}"? Nama kategori pada transaksi lama akan tetap terjaga.`
        }
        labelSetuju={konfirmasiRiwayat ? 'Tetap Hapus' : 'Hapus'}
        bahaya
        onSetuju={() => prosesHapus(Boolean(konfirmasiRiwayat))}
        onBatal={() => {
          setDialogHapus(null);
          setKonfirmasiRiwayat(null);
        }}
        tema={tema}
      />
    </View>
  );
};

const gaya = StyleSheet.create({
  barisTab: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: SKALA_RADIUS.tombol,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  kotakIkon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolKecil: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridWarna: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  bulatWarna: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridIkon: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kotakPilihIkon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
