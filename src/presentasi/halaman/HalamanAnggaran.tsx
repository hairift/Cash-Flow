import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PeriodeAnggaran } from '../../domain/entitas/TipeUmum';
import { namaBulanIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useAnggaranViewModel } from '../viewmodel/useAnggaranViewModel';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DialogKonfirmasiDaisy,
  DropdownPemilihDaisy,
  InputNominalRupiahDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KeadaanErrorDaisy,
  KeadaanKosongDaisy,
  KepalaHalamanDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

export const HalamanAnggaran: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useAnggaranViewModel();
  const navigasi = useNavigation<any>();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [sheetTerbuka, setSheetTerbuka] = useState(false);
  const [nama, setNama] = useState('');
  const [periode, setPeriode] = useState<PeriodeAnggaran>('bulanan');
  const [idKategori, setIdKategori] = useState<string>('');
  const [batasNominal, setBatasNominal] = useState('');
  const [apakahUsaha, setApakahUsaha] = useState(false);
  const [galatForm, setGalatForm] = useState<string | null>(null);
  const [idHapus, setIdHapus] = useState<string | null>(null);

  const bukaForm = () => {
    setNama('');
    setPeriode('bulanan');
    setIdKategori(vm.kategoriPengeluaran[0]?.id ?? '');
    setBatasNominal('');
    setApakahUsaha(false);
    setGalatForm(null);
    setSheetTerbuka(true);
  };

  const simpanAnggaran = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatForm(null);
      await kontainer.kasusAnggaran.simpanAnggaran({
        idProfil: profilAktif.id,
        nama,
        periode,
        idKategori: idKategori || null,
        batasNominalInput: batasNominal,
        apakahAnggaranUsaha: apakahUsaha,
        bulan: vm.bulan,
        tahun: vm.tahun,
      });
      setSheetTerbuka(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menyimpan anggaran.');
    }
  };

  const konfirmasiHapus = async () => {
    if (!kontainer || !idHapus) {
      return;
    }
    await kontainer.kasusAnggaran.hapusAnggaran(idHapus);
    setIdHapus(null);
    await segarkanAplikasi();
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Anggaran & Budgeting"
        subjudul={`${namaBulanIndonesia(vm.bulan)} ${vm.tahun}`}
        tema={tema}
        onKembali={() => navigasi.goBack()}
        kanan={
          <TombolDaisy judul="Buat" onPress={bukaForm} tema={tema} ikonKiri="tambah" ukuranKecil />
        }
      />

      <View style={[gaya.barisPeriode, { borderBottomColor: tema.base300 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bulan sebelumnya"
          onPress={() => vm.geserBulan(-1)}
          style={[gaya.tombolPeriode, { backgroundColor: tema.base200 }]}
        >
          <IkonAplikasi nama="kembali" ukuran={18} warna={tema.baseContent} />
        </Pressable>
        <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
          {namaBulanIndonesia(vm.bulan)} {vm.tahun}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bulan berikutnya"
          onPress={() => vm.geserBulan(1)}
          style={[gaya.tombolPeriode, { backgroundColor: tema.base200 }]}
        >
          <IkonAplikasi nama="panah_kanan" ukuran={18} warna={tema.baseContent} />
        </Pressable>
      </View>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Menghitung realisasi anggaran..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {vm.daftarAnggaran.length === 0 ? (
            <KeadaanKosongDaisy
              tema={tema}
              ikon="anggaran"
              judul="Belum ada anggaran pada periode ini"
              penjelasan="Buat batas pengeluaran bulanan, mingguan, kategori, atau anggaran usaha."
              labelAksi="Buat Anggaran Baru"
              onAksi={bukaForm}
            />
          ) : (
            vm.daftarAnggaran.map((ang) => {
              const warna =
                ang.status === 'terlampaui'
                  ? tema.error
                  : ang.status === 'mendekati_batas'
                    ? tema.warning
                    : tema.primary;
              const sisa = ang.batasNominal.kurang(ang.terpakaiNominal);
              return (
                <KartuDaisy key={ang.id} tema={tema} style={{ marginBottom: 10 }}>
                  <View style={gaya.kepalaKartu}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                        {ang.nama}
                      </Text>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12, marginTop: 2 }}>
                        {ang.periode.toUpperCase()} · {ang.namaKategori}
                        {ang.apakahAnggaranUsaha ? ' · Usaha' : ''}
                      </Text>
                    </View>
                    <LencanaDaisy
                      teks={
                        ang.status === 'terlampaui'
                          ? 'Melebihi Batas'
                          : ang.status === 'mendekati_batas'
                            ? 'Mendekati Batas'
                            : 'Terkendali'
                      }
                      tema={tema}
                      ikon={ang.status === 'aman' ? 'centang' : 'peringatan'}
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
                        { backgroundColor: warna, width: `${Math.min(100, ang.persentaseTerpakai)}%` },
                      ]}
                    />
                  </View>

                  <View style={gaya.barisMeta}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoSedang, fontSize: 13 }}>
                      {ang.terpakaiNominal.keRupiah(sembunyikan)} / {ang.batasNominal.keRupiah(sembunyikan)}
                    </Text>
                    <Text style={{ color: warna, fontFamily: FONT_UI.monoTebal, fontSize: 13 }}>
                      {ang.persentaseTerpakai.toFixed(1)}%
                    </Text>
                  </View>

                  <View style={gaya.barisBawah}>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                      {sisa.apakahNegatif()
                        ? `Lewat batas ${sisa.absolut().keRupiah(sembunyikan)}`
                        : `Sisa anggaran ${sisa.keRupiah(sembunyikan)}`}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus anggaran ${ang.nama}`}
                      onPress={() => setIdHapus(ang.id)}
                      style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 8 }}
                    >
                      <Text style={{ color: tema.error, fontFamily: FONT_UI.semiTebal, fontSize: 12.5 }}>
                        Hapus
                      </Text>
                    </Pressable>
                  </View>
                </KartuDaisy>
              );
            })
          )}

          {vm.riwayatAnggaran.length > 0 ? (
            <KartuDaisy tema={tema} latarSekunder style={{ marginTop: 14 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, marginBottom: 10 }}>
                Riwayat Penggunaan Anggaran
              </Text>
              {vm.riwayatAnggaran.map((r, idx) => (
                <View
                  key={`${r.namaAnggaran}_${idx}`}
                  style={[gaya.barisRiwayat, { borderBottomColor: tema.base300 }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13 }}>
                      {r.namaAnggaran}
                    </Text>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                      {r.periodeLabel}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.monoSedang, fontSize: 12.5 }}>
                      {r.terpakaiNominal.keRupiah(sembunyikan)} / {r.batasNominal.keRupiah(sembunyikan)}
                    </Text>
                    <Text
                      style={{
                        color: r.status === 'terlampaui' ? tema.error : r.status === 'mendekati_batas' ? tema.warning : tema.success,
                        fontFamily: FONT_UI.semiTebal,
                        fontSize: 11.5,
                      }}
                    >
                      {r.persentase.toFixed(0)}%
                    </Text>
                  </View>
                </View>
              ))}
            </KartuDaisy>
          ) : null}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetTerbuka}
        onTutup={() => setSheetTerbuka(false)}
        judul="Buat Batas Anggaran"
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? (
            <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 8 }}>{galatForm}</Text>
          ) : null}
          <InputTeksDaisy
            label="Nama Anggaran"
            tema={tema}
            value={nama}
            onChangeText={setNama}
            placeholder="Contoh: Makan Harian, Operasional Toko"
            wajib
          />
          <DropdownPemilihDaisy
            label="Periode Anggaran"
            tema={tema}
            nilaiTerpilih={periode}
            onPilih={(v) => {
              const p = v as PeriodeAnggaran;
              setPeriode(p);
              if (p === 'usaha') {
                setApakahUsaha(true);
              }
            }}
            opsi={[
              { nilai: 'bulanan', judul: 'Anggaran Bulanan' },
              { nilai: 'mingguan', judul: 'Anggaran Mingguan' },
              { nilai: 'usaha', judul: 'Anggaran Usaha (UMKM)' },
            ]}
          />
          <DropdownPemilihDaisy
            label="Pos Kategori Pengeluaran"
            tema={tema}
            nilaiTerpilih={idKategori}
            onPilih={setIdKategori}
            opsi={[
              { nilai: '', judul: 'Semua Kategori Pengeluaran' },
              ...vm.kategoriPengeluaran.map((k) => ({
                nilai: k.id,
                judul: k.nama,
                ikon: k.ikon,
                warna: k.warna,
              })),
            ]}
          />
          <InputNominalRupiahDaisy
            label="Batas Maksimal Pengeluaran"
            nilai={batasNominal}
            onChangeNilai={setBatasNominal}
            tema={tema}
          />
          <View style={gaya.barisSaklar}>
            <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13.5, flex: 1 }}>
              Hitung Khusus Transaksi Usaha
            </Text>
            <Switch
              value={apakahUsaha}
              onValueChange={setApakahUsaha}
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>
          <TombolDaisy judul="Simpan Anggaran" onPress={simpanAnggaran} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <DialogKonfirmasiDaisy
        terbuka={Boolean(idHapus)}
        judul="Hapus Anggaran?"
        pesan="Batas anggaran ini akan dihapus. Transaksi pengeluaran yang sudah tercatat tidak ikut terhapus."
        labelSetuju="Hapus"
        bahaya
        onSetuju={konfirmasiHapus}
        onBatal={() => setIdHapus(null)}
        tema={tema}
      />
    </View>
  );
};

const gaya = StyleSheet.create({
  barisPeriode: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  tombolPeriode: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kepalaKartu: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  relProgres: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 12,
  },
  isiProgres: {
    height: 10,
    borderRadius: 5,
  },
  barisMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  barisBawah: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  barisRiwayat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  barisSaklar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
});
