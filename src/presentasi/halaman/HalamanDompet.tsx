import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Dompet } from '../../domain/entitas/EntitasKeuangan';
import { JenisDompet } from '../../domain/entitas/TipeUmum';
import { ambilTanggalHariIni, ambilWaktuSekarang } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { useDompetKategoriViewModel } from '../viewmodel/useDompetKategoriViewModel';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import { ItemTransaksiDaisy } from '../komponen/ItemTransaksiDaisy';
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

const DAFTAR_JENIS_DOMPET: { nilai: JenisDompet; judul: string; ikon: string }[] = [
  { nilai: 'tunai', judul: 'Uang Tunai', ikon: 'tunai' },
  { nilai: 'rekening_bank', judul: 'Rekening Bank', ikon: 'bank' },
  { nilai: 'ewallet', judul: 'E-Wallet', ikon: 'ponsel' },
  { nilai: 'usaha', judul: 'Dompet Usaha', ikon: 'toko' },
  { nilai: 'pribadi', judul: 'Dompet Pribadi', ikon: 'dompet' },
  { nilai: 'tabungan', judul: 'Tabungan', ikon: 'tabungan' },
  { nilai: 'keluarga', judul: 'Dompet Keluarga', ikon: 'orang' },
];

export const HalamanDompet: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const vm = useDompetKategoriViewModel();
  const navigasi = useNavigation<any>();
  const rute = useRoute<any>();
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [dompetDipilih, setDompetDipilih] = useState<Dompet | null>(null);
  const [sheetForm, setSheetForm] = useState(false);
  const [dompetEdit, setDompetEdit] = useState<Dompet | null>(null);
  const [nama, setNama] = useState('');
  const [jenis, setJenis] = useState<JenisDompet>('tunai');
  const [saldoAwal, setSaldoAwal] = useState('0');
  const [apakahUsaha, setApakahUsaha] = useState(false);
  const [galatForm, setGalatForm] = useState<string | null>(null);

  const [sheetTransfer, setSheetTransfer] = useState(false);
  const [idAsal, setIdAsal] = useState('');
  const [idTujuan, setIdTujuan] = useState('');
  const [nominalTrf, setNominalTrf] = useState('');
  const [catatanTrf, setCatatanTrf] = useState('');
  const [galatTrf, setGalatTrf] = useState<string | null>(null);

  const [dialogHapus, setDialogHapus] = useState<Dompet | null>(null);
  const [pesanErrorAksi, setPesanErrorAksi] = useState<string | null>(null);

  useEffect(() => {
    const idAwal: string | undefined = rute.params?.idDompetAwal;
    if (idAwal && vm.daftarDompet.length > 0) {
      const temu = vm.daftarDompet.find((d) => d.id === idAwal);
      if (temu) {
        setDompetDipilih(temu);
        vm.muatRiwayatDompet(temu.id);
      }
    } else if (!dompetDipilih && vm.daftarDompet.length > 0) {
      setDompetDipilih(vm.daftarDompet[0]);
      vm.muatRiwayatDompet(vm.daftarDompet[0].id);
    }
  }, [vm.daftarDompet]);

  const bukaFormTambah = () => {
    setDompetEdit(null);
    setNama('');
    setJenis('tunai');
    setSaldoAwal('0');
    setApakahUsaha(false);
    setGalatForm(null);
    setSheetForm(true);
  };

  const bukaFormUbah = (d: Dompet) => {
    setDompetEdit(d);
    setNama(d.nama);
    setJenis(d.jenis);
    setSaldoAwal(d.saldoAwal.keStringDesimal().replace(/\.00$/, ''));
    setApakahUsaha(d.apakahDompetUsaha);
    setGalatForm(null);
    setSheetForm(true);
  };

  const simpanDompet = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatForm(null);
      if (dompetEdit) {
        await kontainer.kasusDompetKategori.ubahDompet({
          idDompet: dompetEdit.id,
          nama,
          jenis,
          saldoAwalInput: saldoAwal,
          apakahDompetUsaha: apakahUsaha,
        });
      } else {
        const infoJenis = DAFTAR_JENIS_DOMPET.find((j) => j.nilai === jenis);
        await kontainer.kasusDompetKategori.buatDompet({
          idProfil: profilAktif.id,
          nama,
          jenis,
          saldoAwalInput: saldoAwal,
          apakahDompetUsaha: apakahUsaha,
          warna: apakahUsaha ? tema.accent : tema.primary,
          ikon: infoJenis?.ikon ?? 'dompet',
        });
      }
      setSheetForm(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatForm(err instanceof Error ? err.message : 'Gagal menyimpan dompet.');
    }
  };

  const bukaTransfer = () => {
    if (vm.daftarDompet.length >= 2) {
      setIdAsal(vm.daftarDompet[0].id);
      setIdTujuan(vm.daftarDompet[1].id);
    }
    setNominalTrf('');
    setCatatanTrf('');
    setGalatTrf(null);
    setSheetTransfer(true);
  };

  const jalankanTransfer = async () => {
    if (!kontainer || !profilAktif) {
      return;
    }
    try {
      setGalatTrf(null);
      await kontainer.kasusTransaksi.transferAntarDompet({
        idProfil: profilAktif.id,
        nominalInput: nominalTrf,
        idDompetAsal: idAsal,
        idDompetTujuan: idTujuan,
        tanggal: ambilTanggalHariIni(),
        waktu: ambilWaktuSekarang(),
        catatan: catatanTrf,
      });
      setSheetTransfer(false);
      await segarkanAplikasi();
    } catch (err) {
      setGalatTrf(err instanceof Error ? err.message : 'Gagal memproses transfer.');
    }
  };

  const konfirmasiHapus = async () => {
    if (!kontainer || !dialogHapus) {
      return;
    }
    try {
      setPesanErrorAksi(null);
      await kontainer.kasusDompetKategori.hapusDompet(dialogHapus.id);
      setDialogHapus(null);
      setDompetDipilih(null);
      await segarkanAplikasi();
    } catch (err) {
      setDialogHapus(null);
      setPesanErrorAksi(err instanceof Error ? err.message : 'Tidak dapat menghapus dompet.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Manajemen Dompet"
        subjudul={`Total saldo: ${vm.totalSaldo.keRupiah(sembunyikan)}`}
        tema={tema}
        onKembali={() => navigasi.goBack()}
        kanan={
          <TombolDaisy
            judul="Tambah"
            onPress={bukaFormTambah}
            tema={tema}
            varian="primer"
            ikonKiri="tambah"
            ukuranKecil
          />
        }
      />

      {vm.sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat daftar dompet..." />
      ) : vm.galat ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={vm.galat} onCobaLagi={vm.muatUlang} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {pesanErrorAksi ? (
            <KartuDaisy tema={tema} style={{ backgroundColor: tema.errorSoft, borderColor: tema.error, marginBottom: 12 }}>
              <Text style={{ color: tema.errorContent, fontFamily: FONT_UI.sedang, fontSize: 13 }}>
                {pesanErrorAksi}
              </Text>
            </KartuDaisy>
          ) : null}

          <View style={gaya.barisAksiAtas}>
            <TombolDaisy
              judul="Transfer Antardompet"
              onPress={bukaTransfer}
              tema={tema}
              varian="sekunder"
              ikonKiri="transfer"
              nonaktif={vm.daftarDompet.length < 2}
              style={{ flex: 1 }}
            />
          </View>

          {vm.daftarDompet.map((d) => {
            const terpilih = dompetDipilih?.id === d.id;
            return (
              <KartuDaisy
                key={d.id}
                tema={tema}
                latarSekunder={!terpilih}
                onPress={() => {
                  setDompetDipilih(d);
                  vm.muatRiwayatDompet(d.id);
                }}
                style={{
                  marginBottom: 10,
                  borderColor: terpilih ? tema.primary : tema.base300,
                  borderWidth: terpilih ? 2 : 1,
                }}
              >
                <View style={gaya.barisDompet}>
                  <View style={[gaya.ikonKotak, { backgroundColor: d.warna + '20' }]}>
                    <IkonAplikasi nama={d.ikon || 'dompet'} ukuran={20} warna={d.warna} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15 }}>
                        {d.nama}
                      </Text>
                      {d.apakahDompetUsaha ? <LencanaDaisy teks="Usaha" tema={tema} varian="aksen" /> : null}
                    </View>
                    <Text style={{ color: tema.primary, fontFamily: FONT_UI.monoTebal, fontSize: 16, marginTop: 2 }}>
                      {d.saldoSaatIni.keRupiah(sembunyikan)}
                    </Text>
                    <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 11.5, marginTop: 2 }}>
                      Saldo awal: {d.saldoAwal.keRupiah(sembunyikan)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Ubah ${d.nama}`}
                      onPress={() => bukaFormUbah(d)}
                      style={[gaya.tombolAksiKecil, { backgroundColor: tema.base100, borderColor: tema.base300 }]}
                    >
                      <IkonAplikasi nama="ubah" ukuran={16} warna={tema.baseContent} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Hapus ${d.nama}`}
                      onPress={() => setDialogHapus(d)}
                      style={[gaya.tombolAksiKecil, { backgroundColor: tema.errorSoft, borderColor: tema.error }]}
                    >
                      <IkonAplikasi nama="hapus" ukuran={16} warna={tema.errorContent} />
                    </Pressable>
                  </View>
                </View>
              </KartuDaisy>
            );
          })}

          {dompetDipilih ? (
            <View style={{ marginTop: 12 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.tebal, fontSize: 15.5, marginBottom: 8 }}>
                Riwayat Transaksi: {dompetDipilih.nama}
              </Text>
              {vm.riwayatDompetTerpilih.length === 0 ? (
                <KeadaanKosongDaisy
                  tema={tema}
                  ikon="transaksi"
                  judul="Belum ada mutasi pada dompet ini"
                  penjelasan="Catat transaksi atau lakukan transfer antardompet untuk melihat mutasi."
                />
              ) : (
                vm.riwayatDompetTerpilih.map((tx) => (
                  <ItemTransaksiDaisy
                    key={tx.id}
                    transaksi={tx}
                    tema={tema}
                    sembunyikanNominal={sembunyikan}
                    onPress={() => navigasi.navigate('HalamanDetailTransaksi', { idTransaksi: tx.id })}
                  />
                ))
              )}
            </View>
          ) : null}
        </ScrollView>
      )}

      <LembarBawahDaisy
        terbuka={sheetForm}
        onTutup={() => setSheetForm(false)}
        judul={dompetEdit ? 'Ubah Dompet' : 'Buat Dompet Baru'}
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          {galatForm ? (
            <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 10 }}>
              {galatForm}
            </Text>
          ) : null}
          <InputTeksDaisy
            label="Nama Dompet"
            tema={tema}
            value={nama}
            onChangeText={setNama}
            placeholder="Contoh: Bank BCA, Kas Toko, Dompet Harian"
            wajib
          />
          <DropdownPemilihDaisy
            label="Jenis Dompet"
            tema={tema}
            nilaiTerpilih={jenis}
            onPilih={(v) => {
              const j = v as JenisDompet;
              setJenis(j);
              if (j === 'usaha') {
                setApakahUsaha(true);
              }
            }}
            opsi={DAFTAR_JENIS_DOMPET}
          />
          <InputNominalRupiahDaisy
            label="Saldo Awal"
            nilai={saldoAwal}
            onChangeNilai={setSaldoAwal}
            tema={tema}
            tampilkanPintasan={false}
          />
          <View style={gaya.barisSaklar}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14 }}>
                Tandai sebagai Dompet Usaha (UMKM)
              </Text>
              <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}>
                Memisahkan perhitungan arus kas usaha dari uang pribadi.
              </Text>
            </View>
            <Switch
              value={apakahUsaha}
              onValueChange={setApakahUsaha}
              trackColor={{ false: tema.base300, true: tema.primary }}
              thumbColor={tema.base100}
            />
          </View>
          <TombolDaisy judul="Simpan Dompet" onPress={simpanDompet} tema={tema} penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <LembarBawahDaisy
        terbuka={sheetTransfer}
        onTutup={() => setSheetTransfer(false)}
        judul="Transfer Antardompet"
        tema={tema}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5, marginBottom: 10 }}>
            Transfer dicatat sebagai perpindahan saldo antardompet dan tidak dihitung sebagai pemasukan atau pengeluaran baru.
          </Text>
          {galatTrf ? (
            <Text style={{ color: tema.error, fontFamily: FONT_UI.sedang, marginBottom: 10 }}>
              {galatTrf}
            </Text>
          ) : null}
          <DropdownPemilihDaisy
            label="Dari Dompet Asal"
            tema={tema}
            nilaiTerpilih={idAsal}
            onPilih={setIdAsal}
            opsi={vm.daftarDompet.map((d) => ({
              nilai: d.id,
              judul: d.nama,
              subjudul: d.saldoSaatIni.keRupiah(sembunyikan),
              ikon: d.ikon,
              warna: d.warna,
            }))}
          />
          <DropdownPemilihDaisy
            label="Ke Dompet Tujuan"
            tema={tema}
            nilaiTerpilih={idTujuan}
            onPilih={setIdTujuan}
            opsi={vm.daftarDompet.map((d) => ({
              nilai: d.id,
              judul: d.nama,
              subjudul: d.saldoSaatIni.keRupiah(sembunyikan),
              ikon: d.ikon,
              warna: d.warna,
            }))}
          />
          <InputNominalRupiahDaisy
            label="Nominal Transfer"
            nilai={nominalTrf}
            onChangeNilai={setNominalTrf}
            tema={tema}
          />
          <InputTeksDaisy
            label="Catatan Transfer"
            tema={tema}
            value={catatanTrf}
            onChangeText={setCatatanTrf}
            placeholder="Contoh: Tarik tunai operasional"
          />
          <TombolDaisy judul="Proses Transfer" onPress={jalankanTransfer} tema={tema} varian="sekunder" penuh />
        </ScrollView>
      </LembarBawahDaisy>

      <DialogKonfirmasiDaisy
        terbuka={Boolean(dialogHapus)}
        judul="Hapus Dompet?"
        pesan={`Anda yakin ingin menghapus dompet "${dialogHapus?.nama ?? ''}"? Sistem akan menolak penghapusan jika masih ada transaksi terkait.`}
        labelSetuju="Hapus"
        bahaya
        onSetuju={konfirmasiHapus}
        onBatal={() => setDialogHapus(null)}
        tema={tema}
      />
    </View>
  );
};

const gaya = StyleSheet.create({
  barisAksiAtas: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  barisDompet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ikonKotak: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolAksiKecil: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisSaklar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
});
