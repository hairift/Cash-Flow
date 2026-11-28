import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { UtangPiutang } from '../../domain/entitas/EntitasKeuangan';
import { JenisUtangPiutang } from '../../domain/entitas/TipeUmum';
import {
  ambilTanggalHariIni,
  formatTanggalIndonesia,
  tambahHariKeTanggal,
} from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useUtangPiutangViewModel } from '../viewmodel/useModulLainViewModel';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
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

export const HalamanUtangPiutang: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useUtangPiutangViewModel();
  const navigasi = useNavigation<any>();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);
  const hariIni = ambilTanggalHariIni();

  const [tabJenis, setTabJenis] = useState<JenisUtangPiutang>('utang');
  const [sheetBaru, setSheetBaru] = useState(false);
  const [namaPihak, setNamaPihak] = useState('');
  const [nominal, setNominal] = useState('');
  const [tanggalTrx, setTanggalTrx] = useState(hariIni);
  const [jatuhTempo, setJatuhTempo] = useState(tambahHariKeTanggal(hariIni, 14));
  const [deskripsi, setDeskripsi] = useState('');
  const [idDompet, setIdDompet] = useState('');
  const [galatForm, setGalatForm] = useState<string | null>(null);

  const [itemDetail, setItemDetail] = useState<UtangPiutang | null>(null);
  const [nominalBayar, setNominalBayar] = useState('');
  const [idDompetBayar, setIdDompetBayar] = useState('');
  const [catatanBayar, setCatatanBayar] = useState('');
  const [galatBayar, setGalatBayar] = useState<string | null>(null);

  const daftarTampil = vm.daftar.filter((item) => item.jenis === tabJenis);

  const bukaFormBaru = () => {
    setNamaPihak('');
    setNominal('');
    setTanggalTrx(hariIni);
    setJatuhTempo(tambahHariKeTanggal(hariIni, 14));
    setDeskripsi('');
    setIdDompet(vm.daftarDompet[0]?.id ?? '');
    setGalatForm(null);
    setSheetBaru(true);
  };

  const simpanUtangPiutang = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatForm(null);
      await kontainer.kasusUtangPiutang.buatCatatanUtangPiutang({
        idProfil: profilAktif.id,
        jenis: tabJenis,
        namaPihak,
        nominalInput: nominal,
        tanggalTransaksi: tanggalTrx,
        tanggalJatuhTempo: jatuhTempo,
        deskripsi,
        idDompetTerkait: idDompet || vm.daftarDompet[0]?.id,
      });
      setSheetBaru(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menyimpan catatan.');
    }
  };

  const bukaDetailCicilan = async (item: UtangPiutang) => {
    setItemDetail(item);
    setNominalBayar(item.sisaKewajiban.keStringDesimal().replace(/\.00$/, ''));
    setIdDompetBayar(item.idDompetTerkait || vm.daftarDompet[0]?.id || '');
    setCatatanBayar('');
    setGalatBayar(null);
    await vm.muatCicilan(item.id);
  };

  const prosesBayar = async () => {
    if (!kontainer || !itemDetail) {
      return;
    }
    try {
      setGalatBayar(null);
      await kontainer.kasusUtangPiutang.catatPembayaranAtauPenerimaan({
        utangPiutang: itemDetail,
        nominalBayarInput: nominalBayar,
        idDompet: idDompetBayar,
        catatan: catatanBayar,
      });
      setItemDetail(null);
      await segarkanAplikasi();
    } catch (err) {
      setGalatBayar(err instanceof Error ? err.message : 'Gagal memproses pembayaran.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Utang & Piutang"
        subjudul="Pembayaran terhubung langsung ke dompet tanpa pencatatan ganda"
        tema={tema}
        onKembali={() => navigasi.goBack()}
        kanan={<TombolDaisy judul="Catat" onPress={bukaFormBaru} tema={tema} ikonKiri="tambah" ukuranKecil />}
      />

      <View style={gaya.barisTab}>
        {(['utang', 'piutang'] as const).map((j) => {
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
                {j === 'utang' ? 'Daftar Utang' : 'Daftar Piutang'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat utang dan piutang..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {daftarTampil.length === 0 ? (
            <KeadaanKosongDaisy
              tema={tema}
              ikon={tabJenis}
              judul={`Belum ada catatan ${tabJenis}`}
              penjelasan={`Tambahkan catatan ${tabJenis} beserta tanggal jatuh tempo agar sistem dapat mengingatkan Anda.`}
              labelAksi={`Tambah ${tabJenis === 'utang' ? 'Utang' : 'Piutang'}`}
              onAksi={bukaFormBaru}
            />
          ) : (
            daftarTampil.map((item) => {
              const lewatTempo = item.status !== 'lunas' && item.tanggalJatuhTempo < hariIni;
              return (
                <KartuDaisy
                  key={item.id}
                  tema={tema}
                  onPress={() => bukaDetailCicilan(item)}
                  style={{ marginBottom: 10 }}
                >
                  <View style={gaya.barisAtas}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                        {item.namaPihak}
                      </Text>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5, marginTop: 2 }}>
                        {item.deskripsi || 'Tanpa deskripsi'}
                      </Text>
                    </View>
                    <LencanaDaisy
                      teks={
                        item.status === 'lunas'
                          ? 'Lunas'
                          : lewatTempo
                            ? 'Lewat Tempo'
                            : item.status === 'cicilan'
                              ? 'Cicilan'
                              : 'Belum Lunas'
                      }
                      tema={tema}
                      varian={
                        item.status === 'lunas'
                          ? 'sukses'
                          : lewatTempo
                            ? 'bahaya'
                            : 'peringatan'
                      }
                    />
                  </View>

                  <View style={gaya.barisBawah}>
                    <View>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11.5 }}>
                        Sisa Kewajiban / Total
                      </Text>
                      <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 14.5 }}>
                        {item.sisaKewajiban.keRupiah(sembunyikan)} / {item.nominalTotal.keRupiah(sembunyikan)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11.5 }}>
                        Jatuh Tempo
                      </Text>
                      <Text
                        style={{
                          color: lewatTempo ? tema.error : tema.baseContent,
                          fontFamily: FONT_UI.semiTebal,
                          fontSize: 12.5,
                        }}
                      >
                        {formatTanggalIndonesia(item.tanggalJatuhTempo, true)}
                      </Text>
                    </View>
                  </View>
                </KartuDaisy>
              );
            })
          )}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetBaru}
        onTutup={() => setSheetBaru(false)}
        judul={`Catat ${tabJenis === 'utang' ? 'Utang' : 'Piutang'} Baru`}
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? (
            <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 8 }}>{galatForm}</Text>
          ) : null}
          <InputTeksDaisy
            label="Nama Pihak Terkait"
            tema={tema}
            value={namaPihak}
            onChangeText={setNamaPihak}
            placeholder="Contoh: Pemasok Beras / Budi"
            wajib
          />
          <InputNominalRupiahDaisy label="Nominal Pokok" nilai={nominal} onChangeNilai={setNominal} tema={tema} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy label="Tanggal Catat" tema={tema} value={tanggalTrx} onChangeText={setTanggalTrx} />
            </View>
            <View style={{ flex: 1 }}>
              <InputTeksDaisy label="Jatuh Tempo" tema={tema} value={jatuhTempo} onChangeText={setJatuhTempo} />
            </View>
          </View>
          <DropdownPemilihDaisy
            label="Dompet Terkait"
            tema={tema}
            nilaiTerpilih={idDompet}
            onPilih={setIdDompet}
            opsi={vm.daftarDompet.map((d) => ({ nilai: d.id, judul: d.nama, ikon: d.ikon, warna: d.warna }))}
          />
          <InputTeksDaisy
            label="Deskripsi"
            tema={tema}
            value={deskripsi}
            onChangeText={setDeskripsi}
            placeholder="Keterangan singkat"
          />
          <TombolDaisy judul="Simpan Catatan" onPress={simpanUtangPiutang} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <LembarBawahDaisy
        terbuka={Boolean(itemDetail)}
        onTutup={() => setItemDetail(null)}
        judul={itemDetail ? `${itemDetail.jenis === 'utang' ? 'Bayar Utang' : 'Terima Piutang'}: ${itemDetail.namaPihak}` : ''}
        tema={tema}
      >
        {itemDetail ? (
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13, marginBottom: 10 }}>
              Sisa kewajiban saat ini: <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal }}>{itemDetail.sisaKewajiban.keRupiah(sembunyikan)}</Text>
            </Text>

            {itemDetail.status !== 'lunas' ? (
              <>
                {galatBayar ? (
                  <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 8 }}>{galatBayar}</Text>
                ) : null}
                <InputNominalRupiahDaisy
                  label="Nominal Pembayaran / Cicilan"
                  nilai={nominalBayar}
                  onChangeNilai={setNominalBayar}
                  tema={tema}
                  tampilkanPintasan={false}
                />
                <DropdownPemilihDaisy
                  label={itemDetail.jenis === 'utang' ? 'Bayar Dari Dompet' : 'Masuk Ke Dompet'}
                  tema={tema}
                  nilaiTerpilih={idDompetBayar}
                  onPilih={setIdDompetBayar}
                  opsi={vm.daftarDompet.map((d) => ({
                    nilai: d.id,
                    judul: d.nama,
                    subjudul: d.saldoSaatIni.keRupiah(sembunyikan),
                    ikon: d.ikon,
                    warna: d.warna,
                  }))}
                />
                <InputTeksDaisy
                  label="Catatan Pembayaran"
                  tema={tema}
                  value={catatanBayar}
                  onChangeText={setCatatanBayar}
                  placeholder="Contoh: Cicilan tahap 1"
                />
                <TombolDaisy
                  judul={itemDetail.jenis === 'utang' ? 'Bayar Utang Sekarang' : 'Catat Penerimaan Piutang'}
                  onPress={prosesBayar}
                  tema={tema}
                  penuh
                />
              </>
            ) : (
              <LencanaDaisy teks="Sudah Lunas Sepenuhnya" tema={tema} varian="sukses" ikon="centang" />
            )}

            <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 14, marginTop: 18, marginBottom: 8 }}>
              Riwayat Cicilan ({vm.cicilanTerpilih.length})
            </Text>
            {vm.cicilanTerpilih.length === 0 ? (
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5 }}>
                Belum ada pembayaran cicilan tercatat.
              </Text>
            ) : (
              vm.cicilanTerpilih.map((c) => (
                <View key={c.id} style={[gaya.barisCicilan, { borderBottomColor: tema.base300 }]}>
                  <View>
                    <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 13 }}>
                      {formatTanggalIndonesia(c.tanggal, true)}
                    </Text>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                      {c.catatan}
                    </Text>
                  </View>
                  <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoSedang, fontSize: 13.5 }}>
                    {c.nominal.keRupiah(sembunyikan)}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        ) : null}
      </LembarBawahDaisy>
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
  barisAtas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  barisBawah: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  barisCicilan: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
});
