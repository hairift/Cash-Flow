import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Dompet, Kategori } from '../../domain/entitas/EntitasKeuangan';
import { JenisTransaksi, MetodePembayaran } from '../../domain/entitas/TipeUmum';
import { ambilTanggalHariIni, ambilWaktuSekarang } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DropdownPemilihDaisy,
  InputNominalRupiahDaisy,
  InputTeksDaisy,
  KepalaHalamanDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

const DAFTAR_METODE: MetodePembayaran[] = [
  'Tunai',
  'Transfer Bank',
  'QRIS',
  'E-Wallet',
  'Kartu Debit',
  'Lainnya',
];

export const HalamanFormTransaksi: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const navigasi = useNavigation<any>();
  const rute = useRoute<any>();
  const idEdit: string | undefined = rute.params?.idEdit;

  const [jenis, setJenis] = useState<JenisTransaksi>(rute.params?.jenisAwal ?? 'pengeluaran');
  const [nominal, setNominal] = useState('');
  const [idKategori, setIdKategori] = useState<string>('');
  const [idDompet, setIdDompet] = useState<string>('');
  const [idDompetTujuan, setIdDompetTujuan] = useState<string>('');
  const [tanggal, setTanggal] = useState(ambilTanggalHariIni());
  const [waktu, setWaktu] = useState(ambilWaktuSekarang());
  const [pihak, setPihak] = useState('');
  const [metode, setMetode] = useState<MetodePembayaran>('Tunai');
  const [catatan, setCatatan] = useState('');
  const [uriFoto, setUriFoto] = useState<string | null>(null);

  const [daftarDompet, setDaftarDompet] = useState<Dompet[]>([]);
  const [daftarKategori, setDaftarKategori] = useState<Kategori[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    const muat = async () => {
      if (!kontainer || !profilAktif) {
        return;
      }
      setSedangMemuat(true);
      try {
        const [dmp, kat] = await Promise.all([
          kontainer.kasusDompetKategori.ambilDaftarDompet(profilAktif.id),
          kontainer.kasusDompetKategori.ambilDaftarKategori(profilAktif.id),
        ]);
        setDaftarDompet(dmp);
        setDaftarKategori(kat);
        if (dmp.length > 0 && !idDompet) {
          setIdDompet(dmp[0].id);
        }
        if (dmp.length > 1 && !idDompetTujuan) {
          setIdDompetTujuan(dmp[1].id);
        }

        if (idEdit) {
          const detail = await kontainer.kasusTransaksi.ambilDetail(idEdit);
          if (detail) {
            setJenis(detail.jenis);
            setNominal(detail.nominal.keStringDesimal().replace(/\.00$/, ''));
            setIdKategori(detail.idKategori ?? '');
            setIdDompet(detail.idDompetAsal);
            setIdDompetTujuan(detail.idDompetTujuan ?? '');
            setTanggal(detail.tanggal);
            setWaktu(detail.waktu);
            setPihak(detail.jenis === 'pemasukan' ? detail.sumberPemasukan : detail.penerima);
            setMetode(detail.metodePembayaran);
            setCatatan(detail.catatan);
            setUriFoto(detail.uriFotoBukti);
          }
        }
      } finally {
        setSedangMemuat(false);
      }
    };
    muat();
  }, [kontainer, profilAktif, idEdit]);

  const kategoriSesuaiJenis = daftarKategori.filter((k) => k.jenis === jenis);

  useEffect(() => {
    if (jenis !== 'transfer' && kategoriSesuaiJenis.length > 0) {
      const masihAda = kategoriSesuaiJenis.some((k) => k.id === idKategori);
      if (!masihAda) {
        setIdKategori(kategoriSesuaiJenis[0].id);
      }
    }
  }, [jenis, daftarKategori]);

  const pilihFotoGaleri = async () => {
    const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!izin.granted) {
      Alert.alert('Izin Diperlukan', 'Berikan akses galeri untuk melampirkan foto bukti transaksi.');
      return;
    }
    const hasil = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!hasil.canceled && hasil.assets.length > 0) {
      setUriFoto(hasil.assets[0].uri);
    }
  };

  const ambilFotoKamera = async () => {
    const izin = await ImagePicker.requestCameraPermissionsAsync();
    if (!izin.granted) {
      Alert.alert('Izin Diperlukan', 'Berikan akses kamera untuk memotret struk transaksi.');
      return;
    }
    const hasil = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });
    if (!hasil.canceled && hasil.assets.length > 0) {
      setUriFoto(hasil.assets[0].uri);
    }
  };

  const tanganiSimpan = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalat(null);
      setSedangSimpan(true);

      if (idEdit) {
        await kontainer.kasusTransaksi.perbaruiTransaksi(idEdit, {
          nominalInput: nominal,
          idKategori,
          idDompet,
          tanggal,
          waktu,
          sumberAtauPenerima: pihak,
          metodePembayaran: metode,
          catatan,
          uriFotoBukti: uriFoto,
        });
      } else if (jenis === 'transfer') {
        await kontainer.kasusTransaksi.transferAntarDompet({
          idProfil: profilAktif.id,
          nominalInput: nominal,
          idDompetAsal: idDompet,
          idDompetTujuan,
          tanggal,
          waktu,
          catatan,
        });
      } else {
        await kontainer.kasusTransaksi.catatTransaksi({
          idProfil: profilAktif.id,
          jenis,
          nominalInput: nominal,
          idKategori,
          idDompet,
          tanggal,
          waktu,
          sumberAtauPenerima: pihak,
          metodePembayaran: metode,
          catatan,
          uriFotoBukti: uriFoto,
        });
      }

      await segarkanAplikasi();
      if (navigasi.canGoBack()) {
        navigasi.goBack();
      } else {
        navigasi.navigate('TabBeranda');
      }
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.');
    } finally {
      setSedangSimpan(false);
    }
  };

  if (sedangMemuat) {
    return <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Menyiapkan formulir pencatatan..." />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: tema.base100 }}
    >
      <KepalaHalamanDaisy
        judul={idEdit ? 'Ubah Transaksi' : 'Catat Transaksi'}
        subjudul={
          jenis === 'pemasukan'
            ? 'Pencatatan uang masuk'
            : jenis === 'pengeluaran'
              ? 'Pencatatan uang keluar'
              : 'Pemindahan saldo antardompet'
        }
        tema={tema}
        onKembali={navigasi.canGoBack() ? () => navigasi.goBack() : undefined}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        {/* Pilihan Jenis Transaksi */}
        {!idEdit ? (
          <View style={gaya.barisTabJenis}>
            {[
              { kode: 'pengeluaran', label: 'Uang Keluar', ikon: 'keluar' },
              { kode: 'pemasukan', label: 'Uang Masuk', ikon: 'masuk' },
              { kode: 'transfer', label: 'Transfer', ikon: 'transfer' },
            ].map((item) => {
              const aktif = jenis === item.kode;
              const warnaAktif =
                item.kode === 'pemasukan'
                  ? tema.success
                  : item.kode === 'pengeluaran'
                    ? tema.accent
                    : tema.secondary;
              return (
                <Pressable
                  key={item.kode}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: aktif }}
                  onPress={() => setJenis(item.kode as JenisTransaksi)}
                  style={[
                    gaya.tombolTabJenis,
                    {
                      backgroundColor: aktif ? warnaAktif : tema.base200,
                      borderColor: aktif ? warnaAktif : tema.base300,
                    },
                  ]}
                >
                  <IkonAplikasi
                    nama={item.ikon}
                    ukuran={16}
                    warna={aktif ? '#F7F5EF' : tema.baseContent}
                  />
                  <Text
                    style={{
                      color: aktif ? '#F7F5EF' : tema.baseContent,
                      fontFamily: FONT_UI.semiTebal,
                      fontSize: 12.5,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {galat ? (
          <View style={[gaya.kotakError, { backgroundColor: tema.errorSoft, borderColor: tema.error }]}>
            <IkonAplikasi nama="peringatan" ukuran={18} warna={tema.errorContent} />
            <Text style={{ color: tema.errorContent, fontFamily: FONT_UI.sedang, fontSize: 13, flex: 1 }}>
              {galat}
            </Text>
          </View>
        ) : null}

        <InputNominalRupiahDaisy
          label="Nominal"
          nilai={nominal}
          onChangeNilai={setNominal}
          tema={tema}
        />

        {jenis !== 'transfer' ? (
          <DropdownPemilihDaisy
            label="Kategori"
            tema={tema}
            nilaiTerpilih={idKategori}
            onPilih={setIdKategori}
            opsi={kategoriSesuaiJenis.map((k) => ({
              nilai: k.id,
              judul: k.nama,
              ikon: k.ikon,
              warna: k.warna,
            }))}
          />
        ) : null}

        <DropdownPemilihDaisy
          label={
            jenis === 'pemasukan'
              ? 'Dompet Tujuan'
              : jenis === 'pengeluaran'
                ? 'Dompet Sumber'
                : 'Dompet Asal'
          }
          tema={tema}
          nilaiTerpilih={idDompet}
          onPilih={setIdDompet}
          opsi={daftarDompet.map((d) => ({
            nilai: d.id,
            judul: d.nama,
            subjudul: `Saldo: ${d.saldoSaatIni.keRupiah()}`,
            ikon: d.ikon,
            warna: d.warna,
          }))}
        />

        {jenis === 'transfer' ? (
          <DropdownPemilihDaisy
            label="Dompet Tujuan Transfer"
            tema={tema}
            nilaiTerpilih={idDompetTujuan}
            onPilih={setIdDompetTujuan}
            opsi={daftarDompet.map((d) => ({
              nilai: d.id,
              judul: d.nama,
              subjudul: `Saldo: ${d.saldoSaatIni.keRupiah()}`,
              ikon: d.ikon,
              warna: d.warna,
            }))}
          />
        ) : null}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1.2 }}>
            <InputTeksDaisy
              label="Tanggal"
              tema={tema}
              value={tanggal}
              onChangeText={setTanggal}
              placeholder="YYYY-MM-DD"
              wajib
            />
          </View>
          <View style={{ flex: 0.8 }}>
            <InputTeksDaisy
              label="Waktu"
              tema={tema}
              value={waktu}
              onChangeText={setWaktu}
              placeholder="HH:mm"
              wajib
            />
          </View>
        </View>

        {jenis !== 'transfer' ? (
          <>
            <InputTeksDaisy
              label={jenis === 'pemasukan' ? 'Sumber Pemasukan' : 'Penerima / Toko'}
              tema={tema}
              value={pihak}
              onChangeText={setPihak}
              placeholder={
                jenis === 'pemasukan'
                  ? 'Contoh: Pelanggan, Kantor, Klien Proyek'
                  : 'Contoh: Toko Sumber Rejeki, PLN, Warung'
              }
            />
            <DropdownPemilihDaisy
              label="Metode Pembayaran"
              tema={tema}
              nilaiTerpilih={metode}
              onPilih={(v) => setMetode(v as MetodePembayaran)}
              opsi={DAFTAR_METODE.map((m) => ({ nilai: m, judul: m }))}
            />
          </>
        ) : null}

        <InputTeksDaisy
          label="Catatan"
          tema={tema}
          value={catatan}
          onChangeText={setCatatan}
          placeholder="Tambahkan detail penting transaksi..."
          multiline
          numberOfLines={3}
          style={{ minHeight: 78, textAlignVertical: 'top' }}
        />

        {jenis !== 'transfer' ? (
          <View style={{ marginBottom: 18 }}>
            <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, marginBottom: 8 }}>
              Foto Bukti Transaksi (Opsional)
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TombolDaisy
                judul="Galeri"
                onPress={pilihFotoGaleri}
                tema={tema}
                varian="hantu"
                ikonKiri="kamera"
                ukuranKecil
                style={{ flex: 1 }}
              />
              <TombolDaisy
                judul="Kamera"
                onPress={ambilFotoKamera}
                tema={tema}
                varian="hantu"
                ikonKiri="kamera"
                ukuranKecil
                style={{ flex: 1 }}
              />
            </View>
            {uriFoto ? (
              <View style={[gaya.pratinjauFoto, { borderColor: tema.base300 }]}>
                <Image source={{ uri: uriFoto }} style={gaya.gambarBukti} resizeMode="cover" />
                <TombolDaisy
                  judul="Hapus Foto"
                  onPress={() => setUriFoto(null)}
                  tema={tema}
                  varian="bahaya"
                  ukuranKecil
                  style={{ marginTop: 8 }}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        <TombolDaisy
          judul={idEdit ? 'Simpan Perubahan Transaksi' : 'Simpan Transaksi'}
          onPress={tanganiSimpan}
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
  barisTabJenis: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tombolTabJenis: {
    flex: 1,
    minHeight: 46,
    borderRadius: SKALA_RADIUS.tombol,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  kotakError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  pratinjauFoto: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
  },
  gambarBukti: {
    width: '100%',
    height: 180,
    borderRadius: 8,
  },
});
