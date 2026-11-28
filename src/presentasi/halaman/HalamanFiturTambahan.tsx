import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TargetTabungan } from '../../domain/entitas/EntitasKeuangan';
import { FrekuensiBerulang, KategoriAset } from '../../domain/entitas/TipeUmum';
import {
  ambilTanggalHariIni,
  formatTanggalIndonesia,
  tambahHariKeTanggal,
} from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useFiturTambahanViewModel } from '../viewmodel/useModulLainViewModel';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DropdownPemilihDaisy,
  InputNominalRupiahDaisy,
  InputTeksDaisy,
  KartuDaisy,
  KeadaanKosongDaisy,
  KepalaHalamanDaisy,
  LembarBawahDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI, SKALA_RADIUS } from '../tema/temaDaisy';

export const HalamanFiturTambahan: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useFiturTambahanViewModel();
  const navigasi = useNavigation<any>();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);
  const hariIni = ambilTanggalHariIni();

  const [tab, setTab] = useState<'tabungan' | 'aset' | 'berulang' | 'catatan'>('tabungan');
  const [sheetTerbuka, setSheetTerbuka] = useState(false);
  const [galatForm, setGalatForm] = useState<string | null>(null);

  const [judul, setJudul] = useState('');
  const [nominal, setNominal] = useState('');
  const [tanggal, setTanggal] = useState(tambahHariKeTanggal(hariIni, 90));
  const [isiCatatan, setIsiCatatan] = useState('');
  const [kategoriAset, setKategoriAset] = useState<KategoriAset>('emas_investasi');
  const [frekuensi, setFrekuensi] = useState<FrekuensiBerulang>('bulanan');
  const [jenisBerulang, setJenisBerulang] = useState<'pemasukan' | 'pengeluaran'>('pengeluaran');
  const [idDompet, setIdDompet] = useState('');

  const [targetSetor, setTargetSetor] = useState<TargetTabungan | null>(null);
  const [nominalSetor, setNominalSetor] = useState('');

  const bukaForm = () => {
    setJudul('');
    setNominal('');
    setIsiCatatan('');
    setTanggal(tab === 'tabungan' ? tambahHariKeTanggal(hariIni, 90) : hariIni);
    setIdDompet(vm.daftarDompet[0]?.id ?? '');
    setGalatForm(null);
    setSheetTerbuka(true);
  };

  const simpanEntri = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatForm(null);
      if (tab === 'tabungan') {
        await kontainer.kasusFiturTambahan.buatTargetTabungan({
          idProfil: profilAktif.id,
          nama: judul,
          nominalTargetInput: nominal,
          tanggalTarget: tanggal,
          idDompet: idDompet || null,
        });
      } else if (tab === 'aset') {
        await kontainer.kasusFiturTambahan.buatAset({
          idProfil: profilAktif.id,
          nama: judul,
          kategori: kategoriAset,
          nilaiEstimasiInput: nominal,
          tanggalPerolehan: tanggal,
          catatan: isiCatatan,
        });
      } else if (tab === 'berulang') {
        await kontainer.kasusFiturTambahan.buatTransaksiBerulang({
          idProfil: profilAktif.id,
          judul,
          jenis: jenisBerulang,
          nominalInput: nominal,
          idKategori: vm.daftarKategori.find((k) => k.jenis === jenisBerulang)?.id ?? null,
          idDompet: idDompet || vm.daftarDompet[0]?.id,
          frekuensi,
          tanggalMulai: tanggal,
        });
      } else {
        await kontainer.kasusFiturTambahan.buatCatatanKeuangan({
          idProfil: profilAktif.id,
          judul,
          isi: isiCatatan,
          tanggal,
          nominalReferensiInput: nominal,
        });
      }
      setSheetTerbuka(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menyimpan data.');
    }
  };

  const setorTabungan = async () => {
    if (!kontainer || !targetSetor) {
      return;
    }
    try {
      setGalatForm(null);
      await kontainer.kasusFiturTambahan.tambahSetoranTargetTabungan(targetSetor, nominalSetor);
      setTargetSetor(null);
      setNominalSetor('');
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menambah progres tabungan.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Perencanaan & Fitur Tambahan"
        subjudul="Target tabungan, aset, jadwal berulang, dan catatan"
        tema={tema}
        onKembali={() => navigasi.goBack()}
        kanan={<TombolDaisy judul="Tambah" onPress={bukaForm} tema={tema} ikonKiri="tambah" ukuranKecil />}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 58 }} contentContainerStyle={gaya.barisTab}>
        {[
          { kode: 'tabungan', label: 'Target Tabungan' },
          { kode: 'aset', label: 'Aset Sederhana' },
          { kode: 'berulang', label: 'Transaksi Berulang' },
          { kode: 'catatan', label: 'Catatan Keuangan' },
        ].map((item) => {
          const aktif = tab === item.kode;
          return (
            <Pressable
              key={item.kode}
              accessibilityRole="tab"
              accessibilityState={{ selected: aktif }}
              onPress={() => setTab(item.kode as any)}
              style={[
                gaya.tab,
                {
                  backgroundColor: aktif ? tema.primary : tema.base200,
                  borderColor: aktif ? tema.primary : tema.base300,
                },
              ]}
            >
              <Text style={{ color: aktif ? tema.primaryContent : tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 12.5 }}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat fitur perencanaan..." />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {tab === 'tabungan' ? (
            vm.targetTabungan.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="tabungan"
                judul="Belum ada target tabungan"
                penjelasan="Tetapkan target dana darurat, peralatan usaha, atau tabungan keluarga."
                labelAksi="Buat Target Tabungan"
                onAksi={bukaForm}
              />
            ) : (
              vm.targetTabungan.map((t) => {
                const persen = t.nominalTerkumpul.persentaseTerhadap(t.nominalTarget);
                return (
                  <KartuDaisy key={t.id} tema={tema} style={{ marginBottom: 10 }}>
                    <View style={gaya.barisAntara}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, flex: 1 }}>
                        {t.nama}
                      </Text>
                      <LencanaDaisy
                        teks={t.selesai ? 'Tercapai' : `${persen.toFixed(0)}%`}
                        tema={tema}
                        varian={t.selesai ? 'sukses' : 'info'}
                      />
                    </View>
                    <View style={[gaya.relProgres, { backgroundColor: tema.base300 }]}>
                      <View
                        style={[
                          gaya.isiProgres,
                          { backgroundColor: tema.primary, width: `${Math.min(100, persen)}%` },
                        ]}
                      />
                    </View>
                    <View style={[gaya.barisAntara, { marginTop: 8 }]}>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.monoSedang, fontSize: 12.5 }}>
                        {t.nominalTerkumpul.keRupiah(sembunyikan)} / {t.nominalTarget.keRupiah(sembunyikan)}
                      </Text>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                        Target {formatTanggalIndonesia(t.tanggalTarget, true)}
                      </Text>
                    </View>
                    {!t.selesai ? (
                      <TombolDaisy
                        judul="Tambah Setoran Tabungan"
                        onPress={() => {
                          setTargetSetor(t);
                          setNominalSetor('');
                          setGalatForm(null);
                        }}
                        tema={tema}
                        varian="garis"
                        ukuranKecil
                        style={{ marginTop: 10 }}
                      />
                    ) : null}
                  </KartuDaisy>
                );
              })
            )
          ) : null}

          {tab === 'aset' ? (
            vm.daftarAset.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="aset"
                judul="Belum ada catatan aset"
                penjelasan="Catat aset seperti emas, inventaris usaha, atau perangkat kerja beserta estimasi nilainya."
                labelAksi="Tambah Aset"
                onAksi={bukaForm}
              />
            ) : (
              vm.daftarAset.map((a) => (
                <KartuDaisy key={a.id} tema={tema} latarSekunder style={{ marginBottom: 10 }}>
                  <View style={gaya.barisAntara}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                        {a.nama}
                      </Text>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                        Diperoleh {formatTanggalIndonesia(a.tanggalPerolehan, true)} · {a.catatan || a.kategori}
                      </Text>
                    </View>
                    <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 15 }}>
                      {a.nilaiEstimasi.keRupiah(sembunyikan)}
                    </Text>
                  </View>
                </KartuDaisy>
              ))
            )
          ) : null}

          {tab === 'berulang' ? (
            vm.transaksiBerulang.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="berulang"
                judul="Belum ada jadwal transaksi berulang"
                penjelasan="Jadwalkan tagihan listrik, sewa, langganan, atau gaji rutin untuk eksekusi cepat."
                labelAksi="Tambah Jadwal Berulang"
                onAksi={bukaForm}
              />
            ) : (
              vm.transaksiBerulang.map((b) => (
                <KartuDaisy key={b.id} tema={tema} style={{ marginBottom: 10 }}>
                  <View style={gaya.barisAntara}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                        {b.judul}
                      </Text>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                        {b.frekuensi.toUpperCase()} · Berikutnya {formatTanggalIndonesia(b.tanggalBerikutnya, true)}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: b.jenis === 'pemasukan' ? tema.success : tema.error,
                        fontFamily: FONT_UI.monoTebal,
                        fontSize: 14,
                      }}
                    >
                      {b.nominal.keRupiah(sembunyikan)}
                    </Text>
                  </View>
                  <TombolDaisy
                    judul="Catat Sekarang & Majukan Jadwal"
                    onPress={async () => {
                      if (!kontainer) {
                        return;
                      }
                      await kontainer.kasusFiturTambahan.jalankanJadwalBerulang(b);
                      await segarkanAplikasi();
                    }}
                    tema={tema}
                    varian="sekunder"
                    ukuranKecil
                    style={{ marginTop: 10 }}
                  />
                </KartuDaisy>
              ))
            )
          ) : null}

          {tab === 'catatan' ? (
            vm.catatanKeuangan.length === 0 ? (
              <KeadaanKosongDaisy
                tema={tema}
                ikon="catatan"
                judul="Belum ada catatan keuangan"
                penjelasan="Simpan memo pengingat, rencana belanja, atau hasil evaluasi keuangan Anda."
                labelAksi="Tulis Catatan"
                onAksi={bukaForm}
              />
            ) : (
              vm.catatanKeuangan.map((c) => (
                <KartuDaisy key={c.id} tema={tema} latarSekunder style={{ marginBottom: 10 }}>
                  <View style={gaya.barisAntara}>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15, flex: 1 }}>
                      {c.judul}
                    </Text>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11.5 }}>
                      {formatTanggalIndonesia(c.tanggal, true)}
                    </Text>
                  </View>
                  <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.reguler, fontSize: 13.5, marginTop: 6, lineHeight: 20 }}>
                    {c.isi}
                  </Text>
                  {c.nominalReferensi ? (
                    <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoSedang, fontSize: 13, marginTop: 6 }}>
                      Estimasi: {c.nominalReferensi.keRupiah(sembunyikan)}
                    </Text>
                  ) : null}
                </KartuDaisy>
              ))
            )
          ) : null}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetTerbuka}
        onTutup={() => setSheetTerbuka(false)}
        judul={
          tab === 'tabungan'
            ? 'Target Tabungan Baru'
            : tab === 'aset'
              ? 'Catat Aset Sederhana'
              : tab === 'berulang'
                ? 'Jadwal Transaksi Berulang'
                : 'Tulis Catatan Keuangan'
        }
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? <Text style={{ color: tema.error, marginBottom: 8 }}>{galatForm}</Text> : null}
          <InputTeksDaisy label="Judul / Nama" tema={tema} value={judul} onChangeText={setJudul} wajib />
          {tab === 'aset' ? (
            <DropdownPemilihDaisy
              label="Kategori Aset"
              tema={tema}
              nilaiTerpilih={kategoriAset}
              onPilih={(v) => setKategoriAset(v as KategoriAset)}
              opsi={[
                { nilai: 'kas_rekening', judul: 'Kas / Deposito' },
                { nilai: 'inventaris_barang', judul: 'Inventaris Usaha' },
                { nilai: 'emas_investasi', judul: 'Emas & Investasi' },
                { nilai: 'properti_alat', judul: 'Properti / Peralatan' },
                { nilai: 'lainnya', judul: 'Aset Lainnya' },
              ]}
            />
          ) : null}
          {tab === 'berulang' ? (
            <>
              <DropdownPemilihDaisy
                label="Jenis Transaksi"
                tema={tema}
                nilaiTerpilih={jenisBerulang}
                onPilih={(v) => setJenisBerulang(v as any)}
                opsi={[
                  { nilai: 'pengeluaran', judul: 'Pengeluaran Rutin' },
                  { nilai: 'pemasukan', judul: 'Pemasukan Rutin' },
                ]}
              />
              <DropdownPemilihDaisy
                label="Frekuensi"
                tema={tema}
                nilaiTerpilih={frekuensi}
                onPilih={(v) => setFrekuensi(v as FrekuensiBerulang)}
                opsi={[
                  { nilai: 'harian', judul: 'Harian' },
                  { nilai: 'mingguan', judul: 'Mingguan' },
                  { nilai: 'bulanan', judul: 'Bulanan' },
                  { nilai: 'tahunan', judul: 'Tahunan' },
                ]}
              />
            </>
          ) : null}
          {tab === 'tabungan' || tab === 'berulang' ? (
            <DropdownPemilihDaisy
              label="Dompet Terkait"
              tema={tema}
              nilaiTerpilih={idDompet}
              onPilih={setIdDompet}
              opsi={vm.daftarDompet.map((d) => ({ nilai: d.id, judul: d.nama }))}
            />
          ) : null}
          <InputNominalRupiahDaisy
            label={tab === 'catatan' ? 'Nominal Referensi (Opsional)' : 'Nominal'}
            nilai={nominal}
            onChangeNilai={setNominal}
            tema={tema}
            tampilkanPintasan={false}
          />
          <InputTeksDaisy label="Tanggal (YYYY-MM-DD)" tema={tema} value={tanggal} onChangeText={setTanggal} />
          {tab === 'aset' || tab === 'catatan' ? (
            <InputTeksDaisy
              label="Keterangan / Isi"
              tema={tema}
              value={isiCatatan}
              onChangeText={setIsiCatatan}
              multiline
              numberOfLines={3}
              wajib={tab === 'catatan'}
            />
          ) : null}
          <TombolDaisy judul="Simpan" onPress={simpanEntri} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <LembarBawahDaisy
        terbuka={Boolean(targetSetor)}
        onTutup={() => setTargetSetor(null)}
        judul={`Setor ke ${targetSetor?.nama ?? ''}`}
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? <Text style={{ color: tema.error, marginBottom: 8 }}>{galatForm}</Text> : null}
          <InputNominalRupiahDaisy label="Nominal Setoran" nilai={nominalSetor} onChangeNilai={setNominalSetor} tema={tema} />
          <TombolDaisy judul="Tambah ke Progres Tabungan" onPress={setorTabungan} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>
    </View>
  );
};

const gaya = StyleSheet.create({
  barisTab: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tab: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: SKALA_RADIUS.tombol,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisAntara: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
});
