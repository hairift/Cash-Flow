import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { JenisLaporanKeuangan } from '../../aplikasi/kasusPenggunaan/KasusPenggunaanLaporan';
import { formatTanggalIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useLaporanViewModel } from '../viewmodel/useLaporanViewModel';
import { GrafikArusKas } from '../komponen/GrafikArusKas';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DropdownPemilihDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KeadaanErrorDaisy,
  KeadaanKosongDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

const PILIHAN_JENIS_LAPORAN: { kode: JenisLaporanKeuangan; label: string }[] = [
  { kode: 'bulanan', label: 'Bulanan' },
  { kode: 'mingguan', label: 'Mingguan' },
  { kode: 'harian', label: 'Harian' },
  { kode: 'tahunan', label: 'Tahunan' },
  { kode: 'arus_kas', label: 'Arus Kas' },
  { kode: 'pemasukan', label: 'Pemasukan' },
  { kode: 'pengeluaran', label: 'Pengeluaran' },
  { kode: 'per_kategori', label: 'Per Kategori' },
  { kode: 'per_dompet', label: 'Per Dompet' },
];

export const HalamanLaporan: React.FC = () => {
  const { tema, kontainer, profilAktif } = useAplikasi();
  const vm = useLaporanViewModel();
  const insets = useSafeAreaInsets();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [sheetFilter, setSheetFilter] = useState(false);
  const [sedangEkspor, setSedangEkspor] = useState(false);

  const eksporPdf = async () => {
    if (!kontainer || !vm.hasil || !profilAktif) {
      return;
    }
    try {
      setSedangEkspor(true);
      await kontainer.kasusLaporan.eksporLaporanPdf(vm.hasil, profilAktif.namaPengguna);
    } catch (err) {
      Alert.alert('Ekspor PDF Gagal', err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat PDF.');
    } finally {
      setSedangEkspor(false);
    }
  };

  const eksporCsv = async () => {
    if (!kontainer || !vm.hasil) {
      return;
    }
    try {
      setSedangEkspor(true);
      await kontainer.kasusLaporan.eksporLaporanCsv(vm.hasil);
    } catch (err) {
      Alert.alert('Ekspor CSV Gagal', err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat CSV.');
    } finally {
      setSedangEkspor(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <View
        style={[
          gaya.kepala,
          { paddingTop: Math.max(12, insets.top + 8), borderBottomColor: tema.base300 },
        ]}
      >
        <View style={gaya.barisJudul}>
          <View style={{ flex: 1 }}>
            <Text style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
              Laporan Keuangan
            </Text>
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
              {formatTanggalIndonesia(vm.tanggalMulai, true)} s/d {formatTanggalIndonesia(vm.tanggalSelesai, true)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter laporan"
            onPress={() => setSheetFilter(true)}
            style={[gaya.tombolFilter, { backgroundColor: tema.base200, borderColor: tema.base300 }]}
          >
            <IkonAplikasi nama="filter" ukuran={18} warna={tema.baseContent} />
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {PILIHAN_JENIS_LAPORAN.map((item) => {
              const aktif = vm.jenis === item.kode;
              return (
                <Pressable
                  key={item.kode}
                  accessibilityRole="button"
                  accessibilityState={{ selected: aktif }}
                  onPress={() => vm.pilihJenisCepat(item.kode)}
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
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Menyusun laporan keuangan..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : vm.hasil ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {/* Ringkasan Utama Laporan */}
          <View style={gaya.gridRingkasan}>
            <KartuDaisy tema={tema} latarSekunder style={gaya.kotakRingkas}>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Total Pemasukan
              </Text>
              <Text style={{ color: tema.success, fontFamily: FONT_UI.monoTebal, fontSize: 16, marginTop: 4 }}>
                {vm.hasil.totalPemasukan.keRupiah(sembunyikan)}
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11, marginTop: 3 }}>
                vs periode lalu: {vm.hasil.perbandinganPemasukanPersen >= 0 ? '+' : ''}
                {vm.hasil.perbandinganPemasukanPersen.toFixed(0)}%
              </Text>
            </KartuDaisy>

            <KartuDaisy tema={tema} latarSekunder style={gaya.kotakRingkas}>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Total Pengeluaran
              </Text>
              <Text style={{ color: tema.error, fontFamily: FONT_UI.monoTebal, fontSize: 16, marginTop: 4 }}>
                {vm.hasil.totalPengeluaran.keRupiah(sembunyikan)}
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11, marginTop: 3 }}>
                vs periode lalu: {vm.hasil.perbandinganPengeluaranPersen >= 0 ? '+' : ''}
                {vm.hasil.perbandinganPengeluaranPersen.toFixed(0)}%
              </Text>
            </KartuDaisy>
          </View>

          <KartuDaisy tema={tema} style={{ marginTop: 10, marginBottom: 12 }}>
            <View style={gaya.barisAntara}>
              <View>
                <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                  Selisih Arus Kas Periode
                </Text>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoTebal, fontSize: 17, marginTop: 2 }}>
                  {vm.hasil.selisihBersih.keRupiah(sembunyikan)}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                  Saldo Akhir Dompet
                </Text>
                <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 17, marginTop: 2 }}>
                  {vm.hasil.saldoAkhirSeluruhDompet.keRupiah(sembunyikan)}
                </Text>
              </View>
            </View>
          </KartuDaisy>

          {/* Ekspor PDF & CSV */}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
            <TombolDaisy
              judul="Ekspor PDF"
              onPress={eksporPdf}
              tema={tema}
              varian="primer"
              ikonKiri="ekspor"
              ukuranKecil
              sedangMemuat={sedangEkspor}
              style={{ flex: 1 }}
            />
            <TombolDaisy
              judul="Ekspor CSV / Excel"
              onPress={eksporCsv}
              tema={tema}
              varian="sekunder"
              ikonKiri="ekspor"
              ukuranKecil
              sedangMemuat={sedangEkspor}
              style={{ flex: 1 }}
            />
          </View>

          <GrafikArusKas
            judulPertanyaan={`Grafik Pemasukan vs Pengeluaran (${vm.hasil.daftarTransaksi.length} transaksi)`}
            data={vm.hasil.seriGrafik}
            tema={tema}
            sembunyikanNominal={sembunyikan}
          />

          {/* Rincian Berdasarkan Kategori */}
          <KartuDaisy tema={tema} style={{ marginTop: 14 }}>
            <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 10 }}>
              Rincian Per Kategori ({vm.jenis === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'})
            </Text>
            {vm.hasil.rincianKategori.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="laporan"
                judul="Belum ada data kategori di periode ini"
                penjelasan="Perluas rentang tanggal atau catat transaksi baru."
              />
            ) : (
              vm.hasil.rincianKategori.map((kat) => (
                <View key={kat.nama} style={{ marginBottom: 10 }}>
                  <View style={gaya.barisAntara}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5 }}>
                      {kat.nama} ({kat.jumlahTransaksi}x)
                    </Text>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoSedang, fontSize: 13 }}>
                      {kat.total.keRupiah(sembunyikan)} ({kat.persentase.toFixed(1)}%)
                    </Text>
                  </View>
                  <View style={[gaya.relBatang, { backgroundColor: tema.base300 }]}>
                    <View
                      style={[
                        gaya.isiBatang,
                        { backgroundColor: kat.warna || tema.primary, width: `${Math.min(100, kat.persentase)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </KartuDaisy>

          {/* Rincian Berdasarkan Dompet */}
          <KartuDaisy tema={tema} latarSekunder style={{ marginTop: 12 }}>
            <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 10 }}>
              Aktivitas Per Dompet
            </Text>
            {vm.hasil.rincianDompet.map((d) => (
              <View key={d.nama} style={[gaya.barisAntara, { paddingVertical: 6 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LencanaDaisy teks={d.nama} tema={tema} />
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                    {d.jumlahTransaksi} transaksi
                  </Text>
                </View>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoSedang, fontSize: 13 }}>
                  {d.total.keRupiah(sembunyikan)}
                </Text>
              </View>
            ))}
          </KartuDaisy>
        </ScrollView>
      ) : null}

      <LembarBawahDaisy
        terbuka={sheetFilter}
        onTutup={() => setSheetFilter(false)}
        judul="Filter Periode & Sumber Laporan"
        tema={tema}
      >
        <ScrollView>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy
                label="Tanggal Mulai"
                tema={tema}
                value={vm.tanggalMulai}
                onChangeText={vm.setTanggalMulai}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy
                label="Tanggal Selesai"
                tema={tema}
                value={vm.tanggalSelesai}
                onChangeText={vm.setTanggalSelesai}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>
          <DropdownPemilihDaisy
            label="Filter Dompet"
            tema={tema}
            nilaiTerpilih={vm.idDompet}
            onPilih={vm.setIdDompet}
            opsi={[
              { nilai: '', judul: 'Semua Dompet' },
              ...vm.daftarDompet.map((d) => ({ nilai: d.id, judul: d.nama, ikon: d.ikon, warna: d.warna })),
            ]}
          />
          <DropdownPemilihDaisy
            label="Filter Kategori"
            tema={tema}
            nilaiTerpilih={vm.idKategori}
            onPilih={vm.setIdKategori}
            opsi={[
              { nilai: '', judul: 'Semua Kategori' },
              ...vm.daftarKategori.map((k) => ({ nilai: k.id, judul: k.nama, ikon: k.ikon, warna: k.warna })),
            ]}
          />
          <TombolDaisy judul="Terapkan Filter Laporan" onPress={() => setSheetFilter(false)} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>
    </View>
  );
};

const gaya = StyleSheet.create({
  kepala: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  barisJudul: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  judul: { fontSize: 20 },
  tombolFilter: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipJenis: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: SKALA_RADIUS.lencana,
    borderWidth: 1,
    justifyContent: 'center',
  },
  gridRingkasan: {
    flexDirection: 'row',
    gap: 10,
  },
  kotakRingkas: { flex: 1 },
  barisAntara: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  relBatang: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 5,
  },
  isiBatang: {
    height: 7,
    borderRadius: 4,
  },
});
