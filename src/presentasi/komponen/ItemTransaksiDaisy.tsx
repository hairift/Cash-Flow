import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Transaksi } from '../../domain/entitas/EntitasKeuangan';
import { formatTanggalIndonesia } from '../../aplikasi/alat/FormatTanggalIndonesia';
import { FONT_UI, SKALA_RADIUS, TokenTemaDaisy } from '../tema/temaDaisy';
import { IkonAplikasi } from './IkonAplikasi';

interface PropsItemTransaksi {
  transaksi: Transaksi;
  tema: TokenTemaDaisy;
  sembunyikanNominal: boolean;
  onPress: () => void;
}

export const ItemTransaksiDaisy: React.FC<PropsItemTransaksi> = ({
  transaksi,
  tema,
  sembunyikanNominal,
  onPress,
}) => {
  const adalahMasuk = transaksi.jenis === 'pemasukan';
  const adalahTransfer = transaksi.jenis === 'transfer';

  const warnaAksen = adalahTransfer
    ? tema.info
    : adalahMasuk
      ? tema.success
      : tema.error;

  const tandaNominal = adalahTransfer ? '↔ ' : adalahMasuk ? '+ ' : '- ';

  const keteranganSekunder = adalahTransfer
    ? `${transaksi.namaDompetAsal ?? 'Asal'} ke ${transaksi.namaDompetTujuan ?? 'Tujuan'}`
    : [
        transaksi.namaDompetAsal ?? 'Dompet',
        adalahMasuk ? transaksi.sumberPemasukan : transaksi.penerima,
      ]
        .filter(Boolean)
        .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${transaksi.namaKategoriTersimpan}, ${tandaNominal}${transaksi.nominal.keRupiah(sembunyikanNominal)}`}
      onPress={onPress}
      style={({ pressed }) => [
        gaya.baris,
        {
          backgroundColor: tema.base100,
          borderColor: tema.base300,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          gaya.kotakIkon,
          { backgroundColor: (transaksi.warnaKategoriTersimpan || warnaAksen) + '20' },
        ]}
      >
        <IkonAplikasi
          nama={transaksi.ikonKategoriTersimpan || (adalahTransfer ? 'transfer' : 'tag')}
          ukuran={19}
          warna={transaksi.warnaKategoriTersimpan || warnaAksen}
        />
      </View>

      <View style={gaya.tengah}>
        <View style={gaya.barisJudul}>
          <Text
            numberOfLines={1}
            style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.semiTebal }]}
          >
            {transaksi.namaKategoriTersimpan}
          </Text>
          {transaksi.uriFotoBukti ? (
            <IkonAplikasi nama="kamera" ukuran={13} warna={tema.baseContentMuted} />
          ) : null}
        </View>
        <Text
          numberOfLines={1}
          style={[gaya.subjudul, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}
        >
          {keteranganSekunder || transaksi.catatan || 'Tanpa catatan'}
        </Text>
        <Text style={[gaya.waktu, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          {formatTanggalIndonesia(transaksi.tanggal, true)} · {transaksi.waktu}
        </Text>
      </View>

      <View style={gaya.kanan}>
        <Text
          style={[
            gaya.nominal,
            {
              color: warnaAksen,
              fontFamily: FONT_UI.monoSedang,
            },
          ]}
        >
          {tandaNominal}
          {transaksi.nominal.keRupiah(sembunyikanNominal)}
        </Text>
        <Text style={[gaya.metode, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          {adalahTransfer ? 'Transfer' : transaksi.metodePembayaran}
        </Text>
      </View>
    </Pressable>
  );
};

const gaya = StyleSheet.create({
  baris: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: SKALA_RADIUS.kartuKecil,
    borderWidth: 1,
    marginBottom: 8,
    minHeight: 68,
    gap: 12,
  },
  kotakIkon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tengah: {
    flex: 1,
    gap: 2,
  },
  barisJudul: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  judul: {
    fontSize: 14.5,
  },
  subjudul: {
    fontSize: 12.5,
  },
  waktu: {
    fontSize: 11.5,
  },
  kanan: {
    alignItems: 'flex-end',
    gap: 3,
  },
  nominal: {
    fontSize: 14,
  },
  metode: {
    fontSize: 11,
  },
});
