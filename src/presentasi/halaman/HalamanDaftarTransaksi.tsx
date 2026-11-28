import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { PengurutanTransaksi } from '../../domain/entitas/TipeUmum';
import { formatTanggalIndonesia, namaBulanIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useTransaksiViewModel } from '../viewmodel/useTransaksiViewModel';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import { ItemTransaksiDaisy } from '../komponen/ItemTransaksiDaisy';
import {
  DropdownPemilihDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KeadaanErrorDaisy,
  KeadaanKosongDaisy,
  LembarBawahDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

export const HalamanDaftarTransaksi: React.FC = () => {
  const { tema, profilAktif } = useAplikasi();
  const vm = useTransaksiViewModel();
  const navigasi = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [modeTampilan, setModeTampilan] = useState<'daftar' | 'kalender'>('daftar');
  const [sheetFilterTerbuka, setSheetFilterTerbuka] = useState(false);

  const sekarang = new Date();
  const [bulanKalender, setBulanKalender] = useState(sekarang.getMonth() + 1);
  const [tahunKalender, setTahunKalender] = useState(sekarang.getFullYear());
  const [tanggalKalenderDipilih, setTanggalKalenderDipilih] = useState(
    `${sekarang.getFullYear()}-${String(sekarang.getMonth() + 1).padStart(2, '0')}-${String(sekarang.getDate()).padStart(2, '0')}`,
  );

  // Hitung sel kalender bulanan agar pengguna dapat mengetuk tanggal dan melihat transaksi hari itu
  const dataKalender = useMemo(() => {
    const jumlahHari = new Date(tahunKalender, bulanKalender, 0).getDate();
    const hariPertama = new Date(tahunKalender, bulanKalender - 1, 1).getDay();
    const sel: (string | null)[] = [];
    for (let i = 0; i < hariPertama; i++) {
      sel.push(null);
    }
    for (let h = 1; h <= jumlahHari; h++) {
      sel.push(
        `${tahunKalender}-${String(bulanKalender).padStart(2, '0')}-${String(h).padStart(2, '0')}`,
      );
    }
    const petaTanggal = new Map<string, { masuk: number; keluar: number }>();
    for (const tx of vm.daftarTransaksi) {
      const entri = petaTanggal.get(tx.tanggal) ?? { masuk: 0, keluar: 0 };
      if (tx.jenis === 'pemasukan') {
        entri.masuk += 1;
      } else if (tx.jenis === 'pengeluaran') {
        entri.keluar += 1;
      }
      petaTanggal.set(tx.tanggal, entri);
    }
    return { sel, petaTanggal };
  }, [bulanKalender, tahunKalender, vm.daftarTransaksi]);

  const transaksiPadaTanggalDipilih = useMemo(
    () => vm.daftarTransaksi.filter((t) => t.tanggal === tanggalKalenderDipilih),
    [vm.daftarTransaksi, tanggalKalenderDipilih],
  );

  const geserBulanKalender = (arah: -1 | 1) => {
    let b = bulanKalender + arah;
    let t = tahunKalender;
    if (b < 1) {
      b = 12;
      t -= 1;
    } else if (b > 12) {
      b = 1;
      t += 1;
    }
    setBulanKalender(b);
    setTahunKalender(t);
  };

  return (
    <View style={[gaya.layar, { backgroundColor: tema.base100 }]}>
      <View
        style={[
          gaya.kepala,
          { paddingTop: Math.max(12, insets.top + 8), borderBottomColor: tema.base300 },
        ]}
      >
        <View style={gaya.barisJudul}>
          <Text numberOfLines={1} style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.tebal, flex: 1 }]}>
            Riwayat Transaksi
          </Text>
          <View style={gaya.toggleMode}>
            {(['daftar', 'kalender'] as const).map((m) => {
              const aktif = modeTampilan === m;
              return (
                <Pressable
                  key={m}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: aktif }}
                  onPress={() => setModeTampilan(m)}
                  style={[
                    gaya.tabMode,
                    {
                      backgroundColor: aktif ? tema.primary : tema.base200,
                      borderColor: tema.base300,
                    },
                  ]}
                >
                  <IkonAplikasi
                    nama={m === 'daftar' ? 'transaksi' : 'kalender'}
                    ukuran={15}
                    warna={aktif ? tema.primaryContent : tema.baseContent}
                  />
                  <Text
                    style={{
                      color: aktif ? tema.primaryContent : tema.baseContent,
                      fontFamily: FONT_UI.semiTebal,
                      fontSize: 12.5,
                    }}
                  >
                    {m === 'daftar' ? 'Daftar' : 'Kalender'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Kotak Pencarian & Tombol Filter */}
        <View style={gaya.barisCari}>
          <View
            style={[
              gaya.kotakCari,
              { backgroundColor: tema.base200, borderColor: tema.base300 },
            ]}
          >
            <IkonAplikasi nama="cari" ukuran={18} warna={tema.baseContentMuted} />
            <TextInput
              value={vm.kataKunci}
              onChangeText={vm.setKataKunci}
              placeholder="Cari nama, kategori, nominal, tanggal..."
              placeholderTextColor={tema.baseContentMuted}
              accessibilityLabel="Cari transaksi"
              style={[gaya.inputCari, { color: tema.baseContent, fontFamily: FONT_UI.reguler }]}
            />
            {vm.kataKunci ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bersihkan pencarian"
                onPress={() => vm.setKataKunci('')}
                style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
              >
                <IkonAplikasi nama="tutup" ukuran={16} warna={tema.baseContentMuted} />
              </Pressable>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter dan Urutkan"
            onPress={() => setSheetFilterTerbuka(true)}
            style={({ pressed }) => [
              gaya.tombolFilter,
              {
                backgroundColor:
                  vm.idDompetFilter || vm.idKategoriFilter || vm.tanggalMulai
                    ? tema.primary
                    : tema.base200,
                borderColor: tema.base300,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <IkonAplikasi
              nama="filter"
              ukuran={18}
              warna={
                vm.idDompetFilter || vm.idKategoriFilter || vm.tanggalMulai
                  ? tema.primaryContent
                  : tema.baseContent
              }
            />
          </Pressable>
        </View>

        {/* Filter Cepat Jenis Transaksi */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { kode: 'semua', label: 'Semua' },
              { kode: 'pemasukan', label: 'Pemasukan' },
              { kode: 'pengeluaran', label: 'Pengeluaran' },
              { kode: 'transfer', label: 'Transfer' },
            ].map((item) => {
              const aktif = vm.jenisFilter === item.kode;
              return (
                <Pressable
                  key={item.kode}
                  accessibilityRole="button"
                  accessibilityState={{ selected: aktif }}
                  onPress={() => vm.setJenisFilter(item.kode as any)}
                  style={[
                    gaya.chipJenis,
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
                      fontSize: 12.5,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat riwayat transaksi..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : modeTampilan === 'daftar' ? (
        <FlatList
          data={vm.daftarTransaksi}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
          ListEmptyComponent={
            <KeadaanKosongDaisy
              tema={tema}
              ikon="transaksi"
              judul="Tidak ada transaksi yang cocok"
              penjelasan="Ubah filter pencarian Anda atau catat transaksi baru."
              labelAksi="Catat Transaksi"
              onAksi={() => navigasi.navigate('TabCatat')}
            />
          }
          renderItem={({ item }) => (
            <ItemTransaksiDaisy
              transaksi={item}
              tema={tema}
              sembunyikanNominal={sembunyikan}
              onPress={() => navigasi.navigate('HalamanDetailTransaksi', { idTransaksi: item.id })}
            />
          )}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
          <KartuDaisy tema={tema}>
            <View style={gaya.navKalender}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bulan sebelumnya"
                onPress={() => geserBulanKalender(-1)}
                style={[gaya.tombolBulan, { backgroundColor: tema.base200 }]}
              >
                <IkonAplikasi nama="kembali" ukuran={18} warna={tema.baseContent} />
              </Pressable>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15.5 }}>
                {namaBulanIndonesia(bulanKalender)} {tahunKalender}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bulan berikutnya"
                onPress={() => geserBulanKalender(1)}
                style={[gaya.tombolBulan, { backgroundColor: tema.base200 }]}
              >
                <IkonAplikasi nama="panah_kanan" ukuran={18} warna={tema.baseContent} />
              </Pressable>
            </View>

            <View style={gaya.gridHariKalender}>
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((h) => (
                <Text
                  key={h}
                  style={[gaya.namaHari, { color: tema.baseContentMuted, fontFamily: FONT_UI.semiTebal }]}
                >
                  {h}
                </Text>
              ))}
            </View>

            <View style={gaya.gridTanggal}>
              {dataKalender.sel.map((iso, idx) => {
                if (!iso) {
                  return <View key={`kosong_${idx}`} style={gaya.selTanggal} />;
                }
                const info = dataKalender.petaTanggal.get(iso);
                const terpilih = iso === tanggalKalenderDipilih;
                return (
                  <Pressable
                    key={iso}
                    accessibilityRole="button"
                    accessibilityLabel={`Tanggal ${formatTanggalIndonesia(iso)}`}
                    onPress={() => setTanggalKalenderDipilih(iso)}
                    style={[
                      gaya.selTanggal,
                      {
                        backgroundColor: terpilih ? tema.primary : 'transparent',
                        borderRadius: 10,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: terpilih ? tema.primaryContent : tema.baseContent,
                        fontFamily: terpilih ? FONT_UI.tebal : FONT_UI.sedang,
                        fontSize: 13,
                      }}
                    >
                      {Number(iso.slice(8, 10))}
                    </Text>
                    <View style={gaya.titikKalenderBaris}>
                      {info?.masuk ? (
                        <View
                          style={[
                            gaya.titikKalender,
                            { backgroundColor: terpilih ? tema.primaryContent : tema.success },
                          ]}
                        />
                      ) : null}
                      {info?.keluar ? (
                        <View
                          style={[
                            gaya.titikKalender,
                            { backgroundColor: terpilih ? tema.accent : tema.error },
                          ]}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </KartuDaisy>

          <Text style={[gaya.subKalender, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
            Transaksi {formatTanggalIndonesia(tanggalKalenderDipilih)}
          </Text>
          {transaksiPadaTanggalDipilih.length === 0 ? (
            <KeadaanKosongDaisy
              tema={tema}
              ikon="kalender"
              judul="Tidak ada transaksi pada tanggal ini"
              penjelasan="Ketuk tanggal bertitik atau catat transaksi baru untuk hari ini."
            />
          ) : (
            transaksiPadaTanggalDipilih.map((tx) => (
              <ItemTransaksiDaisy
                key={tx.id}
                transaksi={tx}
                tema={tema}
                sembunyikanNominal={sembunyikan}
                onPress={() => navigasi.navigate('HalamanDetailTransaksi', { idTransaksi: tx.id })}
              />
            ))
          )}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetFilterTerbuka}
        onTutup={() => setSheetFilterTerbuka(false)}
        judul="Filter & Pengurutan Transaksi"
        tema={tema}
      >
        <ScrollView>
          <DropdownPemilihDaisy
            label="Urutkan Berdasarkan"
            tema={tema}
            nilaiTerpilih={vm.urutan}
            onPilih={(v) => vm.setUrutan(v as PengurutanTransaksi)}
            opsi={[
              { nilai: 'terbaru', judul: 'Terbaru lebih dulu' },
              { nilai: 'terlama', judul: 'Terlama lebih dulu' },
              { nilai: 'nominal_terbesar', judul: 'Nominal terbesar' },
              { nilai: 'nominal_terkecil', judul: 'Nominal terkecil' },
            ]}
          />
          <DropdownPemilihDaisy
            label="Filter Dompet"
            tema={tema}
            nilaiTerpilih={vm.idDompetFilter}
            onPilih={vm.setIdDompetFilter}
            opsi={[
              { nilai: '', judul: 'Semua Dompet' },
              ...vm.daftarDompet.map((d) => ({
                nilai: d.id,
                judul: d.nama,
                ikon: d.ikon,
                warna: d.warna,
              })),
            ]}
          />
          <DropdownPemilihDaisy
            label="Filter Kategori"
            tema={tema}
            nilaiTerpilih={vm.idKategoriFilter}
            onPilih={vm.setIdKategoriFilter}
            opsi={[
              { nilai: '', judul: 'Semua Kategori' },
              ...vm.daftarKategori.map((k) => ({
                nilai: k.id,
                judul: `${k.nama} (${k.jenis})`,
                ikon: k.ikon,
                warna: k.warna,
              })),
            ]}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy
                label="Dari Tanggal"
                tema={tema}
                value={vm.tanggalMulai}
                onChangeText={vm.setTanggalMulai}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy
                label="Sampai Tanggal"
                tema={tema}
                value={vm.tanggalSelesai}
                onChangeText={vm.setTanggalSelesai}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <TombolDaisy
              judul="Atur Ulang"
              onPress={() => {
                vm.aturUlangFilter();
                setSheetFilterTerbuka(false);
              }}
              tema={tema}
              varian="hantu"
              style={{ flex: 1 }}
            />
            <TombolDaisy
              judul="Terapkan"
              onPress={() => setSheetFilterTerbuka(false)}
              tema={tema}
              varian="primer"
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>
      </LembarBawahDaisy>
    </View>
  );
};

const gaya = StyleSheet.create({
  layar: { flex: 1 },
  kepala: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  barisJudul: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  judul: { fontSize: 18 },
  toggleMode: {
    flexDirection: 'row',
    gap: 6,
    flexShrink: 0,
  },
  tabMode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
  },
  barisCari: {
    flexDirection: 'row',
    gap: 8,
  },
  kotakCari: {
    flex: 1,
    minHeight: 46,
    borderRadius: SKALA_RADIUS.input,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  inputCari: {
    flex: 1,
    fontSize: 14,
  },
  tombolFilter: {
    width: 46,
    height: 46,
    borderRadius: SKALA_RADIUS.input,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipJenis: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: SKALA_RADIUS.lencana,
    borderWidth: 1,
    justifyContent: 'center',
  },
  navKalender: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tombolBulan: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridHariKalender: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  namaHari: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
  },
  gridTanggal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selTanggal: {
    width: '14.28%',
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titikKalenderBaris: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
    height: 5,
  },
  titikKalender: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  subKalender: {
    fontSize: 15,
    marginTop: 16,
    marginBottom: 10,
  },
});
