import React from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { DAFTAR_PERAN_PENGGUNA } from '../../domain/entitas/TipeUmum';
import { formatTanggalIndonesia, namaBulanIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useBerandaViewModel } from '../viewmodel/useBerandaViewModel';
import { GrafikArusKas } from '../komponen/GrafikArusKas';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import { ItemTransaksiDaisy } from '../komponen/ItemTransaksiDaisy';
import {
  KartuDaisy,
  KeadaanErrorDaisy,
  KeadaanKosongDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { LogoKasTera } from '../komponen/LogoKasTera';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

export const HalamanBeranda: React.FC = () => {
  const { tema, profilAktif, perbaruiProfilAktif } = useAplikasi();
  const { sedangMemuat, galat, data, muatUlang } = useBerandaViewModel();
  const navigasi = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const sekarang = new Date();
  const labelBulanIni = `${namaBulanIndonesia(sekarang.getMonth() + 1)} ${sekarang.getFullYear()}`;
  const infoPeran = DAFTAR_PERAN_PENGGUNA.find((p) => p.kode === profilAktif?.peran);
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const togglePrivasiSaldo = () => {
    perbaruiProfilAktif({ sembunyikanSaldo: !sembunyikan });
  };

  if (sedangMemuat && !data) {
    return <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Menyiapkan ringkasan keuangan..." />;
  }

  if (galat && !data) {
    return (
      <View style={[gaya.layarPenuh, { backgroundColor: tema.base100, padding: 18, paddingTop: insets.top + 18 }]}>
        <KeadaanErrorDaisy tema={tema} pesan={galat} onCobaLagi={muatUlang} />
      </View>
    );
  }

  return (
    <View style={[gaya.layarPenuh, { backgroundColor: tema.base100 }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(14, insets.top + 8),
          paddingHorizontal: 16,
          paddingBottom: 28,
        }}
        refreshControl={
          <RefreshControl refreshing={sedangMemuat} onRefresh={muatUlang} tintColor={tema.primary} />
        }
      >
        {/* Kepala Halaman: Identitas Pengguna, Peran, dan Toggle Privasi Nominal */}
        <View style={gaya.kepalaBaris}>
          <View style={gaya.kepalaKiri}>
            <LogoKasTera
              ukuran={38}
              warnaUtama={tema.primary}
              warnaAksen={tema.accent}
              warnaHalaman={tema.base200}
            />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={[gaya.namaProfil, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
                {profilAktif?.namaPengguna ?? 'KasTera'}
              </Text>
              <Text numberOfLines={1} style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                {infoPeran?.judul ?? 'Pengguna Pribadi'}
              </Text>
            </View>
          </View>

          <View style={gaya.kepalaKanan}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={sembunyikan ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'}
              onPress={togglePrivasiSaldo}
              style={({ pressed }) => [
                gaya.tombolIkonBulat,
                {
                  backgroundColor: tema.base200,
                  borderColor: tema.base300,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <IkonAplikasi
                nama={sembunyikan ? 'mata_tutup' : 'mata_buka'}
                ukuran={19}
                warna={tema.baseContent}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kelola Dompet"
              onPress={() => navigasi.navigate('HalamanDompet')}
              style={({ pressed }) => [
                gaya.tombolIkonBulat,
                {
                  backgroundColor: tema.base200,
                  borderColor: tema.base300,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <IkonAplikasi nama="dompet" ukuran={19} warna={tema.primary} />
            </Pressable>
          </View>
        </View>

        {/* Kartu Ledger Saldo Utama dengan bobot editorial khusus */}
        {data ? (
          <>
            <View
              style={[
                gaya.kartuSaldoUtama,
                {
                  backgroundColor: tema.primary,
                  borderColor: tema.primary,
                },
              ]}
            >
              <View style={gaya.barisAtasSaldo}>
                <Text style={{ color: tema.primaryContent, opacity: 0.88, fontFamily: FONT_UI.sedang, fontSize: 13 }}>
                  Total Saldo Keseluruhan
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Catat transaksi baru cepat"
                  onPress={() => navigasi.navigate('TabCatat')}
                  style={({ pressed }) => [
                    gaya.tombolCepatHero,
                    { backgroundColor: tema.accent, opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <IkonAplikasi nama="tambah" ukuran={15} warna={tema.accentContent} />
                  <Text style={{ color: tema.accentContent, fontFamily: FONT_UI.semiTebal, fontSize: 12.5 }}>
                    Catat Cepat
                  </Text>
                </Pressable>
              </View>

              <Text style={[gaya.angkaSaldoUtama, { color: tema.primaryContent, fontFamily: FONT_UI.monoTebal }]}>
                {data.totalSaldo.keRupiah(sembunyikan)}
              </Text>

              <View style={[gaya.garisPembatasHero, { backgroundColor: tema.primaryContent + '26' }]} />

              <View style={gaya.gridArusBulan}>
                <View style={gaya.kolomArus}>
                  <Text style={[gaya.labelArus, { color: tema.primaryContent }]}>
                    Pemasukan {labelBulanIni}
                  </Text>
                  <Text style={[gaya.angkaArus, { color: tema.primaryContent, fontFamily: FONT_UI.monoSedang }]}>
                    {data.pemasukanBulanIni.keRupiah(sembunyikan)}
                  </Text>
                </View>

                <View style={gaya.kolomArus}>
                  <Text style={[gaya.labelArus, { color: tema.primaryContent }]}>
                    Pengeluaran {labelBulanIni}
                  </Text>
                  <Text style={[gaya.angkaArus, { color: tema.primaryContent, fontFamily: FONT_UI.monoSedang }]}>
                    {data.pengeluaranBulanIni.keRupiah(sembunyikan)}
                  </Text>
                </View>
              </View>

              <View style={[gaya.barisSelisih, { backgroundColor: tema.primaryContent + '18' }]}>
                <Text style={{ color: tema.primaryContent, fontFamily: FONT_UI.sedang, fontSize: 12.5 }}>
                  Selisih Bersih Bulan Ini
                </Text>
                <Text style={{ color: tema.primaryContent, fontFamily: FONT_UI.monoTebal, fontSize: 13.5 }}>
                  {data.selisihBulanIni.keRupiah(sembunyikan)}
                </Text>
              </View>
            </View>

            {/* Strip Kondisi Keuangan */}
            <KartuDaisy tema={tema} latarSekunder style={{ marginTop: 12 }}>
              <View style={gaya.barisKondisi}>
                <LencanaDaisy
                  teks={data.kondisiKeuangan.statusLabel}
                  tema={tema}
                  ikon={
                    data.kondisiKeuangan.tingkat === 'sehat'
                      ? 'centang'
                      : data.kondisiKeuangan.tingkat === 'belum_ada_data'
                        ? 'info'
                        : 'peringatan'
                  }
                  varian={
                    data.kondisiKeuangan.tingkat === 'sehat'
                      ? 'sukses'
                      : data.kondisiKeuangan.tingkat === 'perhatian'
                        ? 'bahaya'
                        : data.kondisiKeuangan.tingkat === 'waspada'
                          ? 'peringatan'
                          : 'info'
                  }
                />
                {data.kondisiKeuangan.tingkat !== 'belum_ada_data' ? (
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.monoSedang, fontSize: 12 }}>
                    Rasio sisa: {data.kondisiKeuangan.rasioTabunganPersen.toFixed(0)}%
                  </Text>
                ) : null}
              </View>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.reguler, fontSize: 13, marginTop: 8, lineHeight: 19 }}>
                {data.kondisiKeuangan.pesanRingkas}
              </Text>
            </KartuDaisy>

            {/* Menu Jalan Pintas Fitur Utama */}
            <View style={gaya.gridPintasan}>
              {[
                { label: 'Dompet', ikon: 'dompet', tujuan: 'HalamanDompet', warna: tema.primary },
                { label: 'Anggaran', ikon: 'anggaran', tujuan: 'HalamanAnggaran', warna: tema.secondary },
                { label: 'Utang/Piutang', ikon: 'utang', tujuan: 'HalamanUtangPiutang', warna: tema.accent },
                ...(profilAktif?.modulUmkmAktif
                  ? [{ label: 'Modul UMKM', ikon: 'toko', tujuan: 'HalamanUmkm', warna: tema.primary }]
                  : []),
                { label: 'Target & Aset', ikon: 'tabungan', tujuan: 'HalamanFiturTambahan', warna: tema.info },
                { label: 'Kategori', ikon: 'tag', tujuan: 'HalamanKategori', warna: tema.secondary },
              ].map((tombol) => (
                <Pressable
                  key={tombol.tujuan}
                  accessibilityRole="button"
                  accessibilityLabel={`Buka menu ${tombol.label}`}
                  onPress={() => navigasi.navigate(tombol.tujuan)}
                  style={({ pressed }) => [
                    gaya.itemPintasan,
                    {
                      backgroundColor: tema.base200,
                      borderColor: tema.base300,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={[gaya.ikonPintasan, { backgroundColor: tombol.warna + '1E' }]}>
                    <IkonAplikasi nama={tombol.ikon} ukuran={18} warna={tombol.warna} />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 11 }}
                  >
                    {tombol.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Strip Dompet Aktif */}
            <View style={gaya.kepalaBagian}>
              <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
                Dompet Anda ({data.daftarDompet.length})
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigasi.navigate('HalamanDompet')}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}
              >
                <Text style={{ color: tema.primary, fontFamily: FONT_UI.semiTebal, fontSize: 13 }}>
                  Kelola
                </Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {data.daftarDompet.map((d) => (
                  <Pressable
                    key={d.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Dompet ${d.nama}, saldo ${d.saldoSaatIni.keRupiah(sembunyikan)}`}
                    onPress={() => navigasi.navigate('HalamanDompet', { idDompetAwal: d.id })}
                    style={({ pressed }) => [
                      gaya.kartuDompetMini,
                      {
                        backgroundColor: tema.base200,
                        borderColor: tema.base300,
                        opacity: pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <View style={gaya.barisDompetAtas}>
                      <View style={[gaya.bulatDompet, { backgroundColor: d.warna + '24' }]}>
                        <IkonAplikasi nama={d.ikon || 'dompet'} ukuran={16} warna={d.warna} />
                      </View>
                      {d.apakahDompetUsaha ? <LencanaDaisy teks="Usaha" tema={tema} varian="aksen" /> : null}
                    </View>
                    <Text numberOfLines={1} style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, marginTop: 8 }}>
                      {d.nama}
                    </Text>
                    <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 14, marginTop: 3 }}>
                      {d.saldoSaatIni.keRupiah(sembunyikan)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Grafik Arus Kas 7 Hari Terakhir */}
            <GrafikArusKas
              judulPertanyaan="Arus Kas 7 Hari Terakhir: Pemasukan vs Pengeluaran"
              data={data.seriArusKasHarian}
              tema={tema}
              sembunyikanNominal={sembunyikan}
            />

            {/* Ringkasan Anggaran */}
            <View style={[gaya.kepalaBagian, { marginTop: 16 }]}>
              <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
                Ringkasan Anggaran
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigasi.navigate('HalamanAnggaran')}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}
              >
                <Text style={{ color: tema.primary, fontFamily: FONT_UI.semiTebal, fontSize: 13 }}>
                  Atur Batas
                </Text>
              </Pressable>
            </View>

            {data.ringkasanAnggaran.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="anggaran"
                judul="Belum ada batas anggaran bulan ini"
                penjelasan="Tetapkan batas pengeluaran per kategori atau usaha agar pengeluaran tetap terjaga."
                labelAksi="Buat Anggaran"
                onAksi={() => navigasi.navigate('HalamanAnggaran')}
              />
            ) : (
              <View style={{ gap: 8 }}>
                {data.ringkasanAnggaran.slice(0, 3).map((ang) => {
                  const warnaProgres =
                    ang.status === 'terlampaui'
                      ? tema.error
                      : ang.status === 'mendekati_batas'
                        ? tema.warning
                        : tema.primary;
                  return (
                    <KartuDaisy key={ang.id} tema={tema} latarSekunder onPress={() => navigasi.navigate('HalamanAnggaran')}>
                      <View style={gaya.barisAnggaranAtas}>
                        <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14, flex: 1 }}>
                          {ang.nama}
                        </Text>
                        <LencanaDaisy
                          teks={
                            ang.status === 'terlampaui'
                              ? 'Terlampaui'
                              : ang.status === 'mendekati_batas'
                                ? 'Mendekati Batas'
                                : 'Aman'
                          }
                          tema={tema}
                          varian={
                            ang.status === 'terlampaui'
                              ? 'bahaya'
                              : ang.status === 'mendekati_batas'
                                ? 'peringatan'
                                : 'sukses'
                          }
                        />
                      </View>
                      <View style={[gaya.relProgres, { backgroundColor: tema.base300 }]}>
                        <View
                          style={[
                            gaya.isiProgres,
                            {
                              backgroundColor: warnaProgres,
                              width: `${Math.min(100, ang.persentaseTerpakai)}%`,
                            },
                          ]}
                        />
                      </View>
                      <View style={gaya.barisAnggaranBawah}>
                        <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                          Terpakai {ang.terpakaiNominal.keRupiah(sembunyikan)} dari {ang.batasNominal.keRupiah(sembunyikan)}
                        </Text>
                        <Text style={{ color: warnaProgres, fontFamily: FONT_UI.monoSedang, fontSize: 12 }}>
                          {ang.persentaseTerpakai.toFixed(0)}%
                        </Text>
                      </View>
                    </KartuDaisy>
                  );
                })}
              </View>
            )}

            {/* Riwayat Transaksi Terbaru */}
            <View style={[gaya.kepalaBagian, { marginTop: 16 }]}>
              <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
                Transaksi Terbaru
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigasi.navigate('TabTransaksi')}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}
              >
                <Text style={{ color: tema.primary, fontFamily: FONT_UI.semiTebal, fontSize: 13 }}>
                  Lihat Semua
                </Text>
              </Pressable>
            </View>

            {data.transaksiTerbaru.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="transaksi"
                judul="Belum ada transaksi tercatat"
                penjelasan="Mulai catat pemasukan, pengeluaran, atau transfer antar dompet pertama Anda."
                labelAksi="Catat Transaksi Pertama"
                onAksi={() => navigasi.navigate('TabCatat')}
              />
            ) : (
              data.transaksiTerbaru.map((tx) => (
                <ItemTransaksiDaisy
                  key={tx.id}
                  transaksi={tx}
                  tema={tema}
                  sembunyikanNominal={sembunyikan}
                  onPress={() => navigasi.navigate('HalamanDetailTransaksi', { idTransaksi: tx.id })}
                />
              ))
            )}

            {/* Ringkasan Keuangan Otomatis */}
            <KartuDaisy tema={tema} style={{ marginTop: 10 }}>
              <Text style={[gaya.judulBagian, { color: tema.baseContent, fontFamily: FONT_UI.tebal, marginBottom: 8 }]}>
                Ringkasan Keuangan Otomatis
              </Text>
              {data.ringkasanOtomatis.map((kalimat, idx) => (
                <View key={idx} style={gaya.barisPoin}>
                  <View style={[gaya.titikPoin, { backgroundColor: tema.accent }]} />
                  <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, flex: 1, lineHeight: 19 }}>
                    {kalimat}
                  </Text>
                </View>
              ))}
              {data.utangJatuhTempoDekat.length > 0 ? (
                <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: tema.base300 }}>
                  <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13, marginBottom: 4 }}>
                    Utang & Piutang Aktif Terdekat
                  </Text>
                  {data.utangJatuhTempoDekat.map((u) => (
                    <Text key={u.id} style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5 }}>
                      {u.jenis === 'utang' ? 'Utang ke' : 'Piutang dari'} {u.namaPihak}: {u.sisaKewajiban.keRupiah(sembunyikan)} (tempo {formatTanggalIndonesia(u.tanggalJatuhTempo, true)})
                    </Text>
                  ))}
                  <TombolDaisy
                    judul="Kelola Utang & Piutang"
                    onPress={() => navigasi.navigate('HalamanUtangPiutang')}
                    tema={tema}
                    varian="garis"
                    ukuranKecil
                    style={{ marginTop: 10 }}
                  />
                </View>
              ) : null}
            </KartuDaisy>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
};

const gaya = StyleSheet.create({
  layarPenuh: { flex: 1 },
  kepalaBaris: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  kepalaKiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  namaProfil: { fontSize: 17 },
  kepalaKanan: {
    flexDirection: 'row',
    gap: 8,
  },
  tombolIkonBulat: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kartuSaldoUtama: {
    borderRadius: SKALA_RADIUS.kotak,
    padding: 18,
  },
  barisAtasSaldo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tombolCepatHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    minHeight: 36,
    borderRadius: 10,
  },
  angkaSaldoUtama: {
    fontSize: 28,
    marginTop: 6,
  },
  garisPembatasHero: {
    height: 1,
    marginVertical: 14,
  },
  gridArusBulan: {
    flexDirection: 'row',
    gap: 12,
  },
  kolomArus: { flex: 1 },
  labelArus: {
    fontSize: 11.5,
    opacity: 0.85,
  },
  angkaArus: {
    fontSize: 15,
    marginTop: 3,
  },
  barisSelisih: {
    marginTop: 12,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barisKondisi: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gridPintasan: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    marginBottom: 8,
  },
  itemPintasan: {
    width: '31.5%',
    minHeight: 68,
    borderRadius: SKALA_RADIUS.kartuKecil,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ikonPintasan: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kepalaBagian: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  judulBagian: { fontSize: 15.5 },
  kartuDompetMini: {
    width: 158,
    borderRadius: SKALA_RADIUS.kartuKecil,
    borderWidth: 1,
    padding: 12,
  },
  barisDompetAtas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bulatDompet: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisAnggaranAtas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  relProgres: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 10,
  },
  isiProgres: {
    height: 8,
    borderRadius: 4,
  },
  barisAnggaranBawah: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  barisPoin: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  titikPoin: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
});
