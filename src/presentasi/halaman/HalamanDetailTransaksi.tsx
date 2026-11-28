import React, { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { formatTanggalIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { IndikatorMuatDaisy } from '../komponen/IndikatorMuatDaisy';
import {
  DialogKonfirmasiDaisy,
  KartuDaisy,
  KeadaanErrorDaisy,
  KepalaHalamanDaisy,
  LencanaDaisy,
  TombolDaisy,
} from '../komponen/KomponenDasarDaisy';
import { FONT_UI } from '../tema/temaDaisy';

export const HalamanDetailTransaksi: React.FC = () => {
  const { tema, kontainer, profilAktif, segarkanAplikasi } = useAplikasi();
  const navigasi = useNavigation<any>();
  const rute = useRoute<any>();
  const idTransaksi: string = rute.params?.idTransaksi;
  const sembunyikan = Boolean(profilAktif?.sembunyikanSaldo);

  const [transaksi, setTransaksi] = useState<Transaksi | null>(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [dialogHapus, setDialogHapus] = useState(false);
  const [sedangHapus, setSedangHapus] = useState(false);

  const muatDetail = useCallback(async () => {
    if (!kontainer) {
      return;
    }
    try {
      setSedangMemuat(true);
      setGalat(null);
      const data = await kontainer.kasusTransaksi.ambilDetail(idTransaksi);
      if (!data) {
        setGalat('Data transaksi tidak ditemukan atau sudah dihapus.');
      } else {
        setTransaksi(data);
      }
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat detail transaksi.');
    } finally {
      setSedangMemuat(false);
    }
  }, [kontainer, idTransaksi]);

  useEffect(() => {
    muatDetail();
  }, [muatDetail]);

  const konfirmasiHapus = async () => {
    if (!kontainer || !transaksi) {
      return;
    }
    try {
      setSedangHapus(true);
      await kontainer.kasusTransaksi.hapusTransaksi(transaksi.id);
      await segarkanAplikasi();
      setDialogHapus(false);
      navigasi.goBack();
    } catch (err) {
      setDialogHapus(false);
      setGalat(err instanceof Error ? err.message : 'Gagal menghapus transaksi.');
    } finally {
      setSedangHapus(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.base100 }}>
      <KepalaHalamanDaisy
        judul="Detail Transaksi"
        tema={tema}
        onKembali={() => navigasi.goBack()}
      />

      {sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="penuh" label="Memuat detail transaksi..." />
      ) : galat || !transaksi ? (
        <View style={{ padding: 16 }}>
          <KeadaanErrorDaisy tema={tema} pesan={galat ?? 'Transaksi tidak tersedia.'} onCobaLagi={muatDetail} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          <KartuDaisy tema={tema} style={{ alignItems: 'center', paddingVertical: 22 }}>
            <View
              style={[
                gaya.wadahIkonBesar,
                { backgroundColor: (transaksi.warnaKategoriTersimpan || tema.primary) + '20' },
              ]}
            >
              <IkonAplikasi
                nama={transaksi.ikonKategoriTersimpan || 'tag'}
                ukuran={28}
                warna={transaksi.warnaKategoriTersimpan || tema.primary}
              />
            </View>
            <LencanaDaisy
              teks={
                transaksi.jenis === 'pemasukan'
                  ? 'Uang Masuk'
                  : transaksi.jenis === 'pengeluaran'
                    ? 'Uang Keluar'
                    : 'Transfer Antardompet'
              }
              tema={tema}
              varian={
                transaksi.jenis === 'pemasukan'
                  ? 'sukses'
                  : transaksi.jenis === 'pengeluaran'
                    ? 'bahaya'
                    : 'info'
              }
            />
            <Text style={[gaya.nominalBesar, { color: tema.baseContent, fontFamily: FONT_UI.monoTebal }]}>
              {transaksi.nominal.keRupiah(sembunyikan)}
            </Text>
            <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.sedang, fontSize: 14 }}>
              {transaksi.namaKategoriTersimpan}
            </Text>
          </KartuDaisy>

          <KartuDaisy tema={tema} latarSekunder style={{ marginTop: 12, gap: 12 }}>
            {[
              { label: 'Tanggal & Waktu', nilai: `${formatTanggalIndonesia(transaksi.tanggal)} · ${transaksi.waktu}` },
              {
                label: transaksi.jenis === 'transfer' ? 'Dompet Asal -> Tujuan' : 'Dompet',
                nilai:
                  transaksi.jenis === 'transfer'
                    ? `${transaksi.namaDompetAsal ?? '-'} ke ${transaksi.namaDompetTujuan ?? '-'}`
                    : transaksi.namaDompetAsal ?? '-',
              },
              ...(transaksi.sumberPemasukan
                ? [{ label: 'Sumber Pemasukan', nilai: transaksi.sumberPemasukan }]
                : []),
              ...(transaksi.penerima ? [{ label: 'Penerima', nilai: transaksi.penerima }] : []),
              { label: 'Metode Pembayaran', nilai: transaksi.metodePembayaran },
              { label: 'Catatan', nilai: transaksi.catatan || 'Tidak ada catatan tambahan' },
            ].map((baris) => (
              <View key={baris.label} style={[gaya.barisDetail, { borderBottomColor: tema.base300 }]}>
                <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5 }}>
                  {baris.label}
                </Text>
                <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14, marginTop: 2 }}>
                  {baris.nilai}
                </Text>
              </View>
            ))}
          </KartuDaisy>

          {transaksi.uriFotoBukti ? (
            <KartuDaisy tema={tema} style={{ marginTop: 12 }}>
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.semiTebal, fontSize: 14, marginBottom: 8 }}>
                Foto Bukti Transaksi
              </Text>
              <Image
                source={{ uri: transaksi.uriFotoBukti }}
                style={{ width: '100%', height: 240, borderRadius: 10 }}
                resizeMode="cover"
              />
            </KartuDaisy>
          ) : null}

          <View style={gaya.barisAksi}>
            {transaksi.jenis !== 'transfer' && !transaksi.idReferensiUtang ? (
              <TombolDaisy
                judul="Ubah"
                onPress={() => navigasi.navigate('TabCatat', { idEdit: transaksi.id })}
                tema={tema}
                varian="sekunder"
                ikonKiri="ubah"
                style={{ flex: 1 }}
              />
            ) : null}
            <TombolDaisy
              judul="Hapus"
              onPress={() => setDialogHapus(true)}
              tema={tema}
              varian="bahaya"
              ikonKiri="hapus"
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>
      )}

      <DialogKonfirmasiDaisy
        terbuka={dialogHapus}
        judul="Hapus Transaksi?"
        pesan="Saldo dompet terkait akan otomatis dikembalikan seperti sebelum transaksi ini dicatat."
        labelSetuju="Ya, Hapus"
        bahaya
        sedangProses={sedangHapus}
        onSetuju={konfirmasiHapus}
        onBatal={() => setDialogHapus(false)}
        tema={tema}
      />
    </View>
  );
};

const gaya = StyleSheet.create({
  wadahIkonBesar: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  nominalBesar: {
    fontSize: 28,
    marginTop: 10,
    marginBottom: 4,
  },
  barisDetail: {
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  barisAksi: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
});
