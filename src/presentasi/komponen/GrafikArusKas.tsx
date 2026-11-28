import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { FONT_UI, TokenTemaDaisy } from '../tema/temaDaisy';
import { KartuDaisy } from './KomponenDasarDaisy';

export interface DataBatangArusKas {
  label: string;
  pemasukan: number;
  pengeluaran: number;
}

interface PropsGrafik {
  judulPertanyaan: string;
  data: DataBatangArusKas[];
  tema: TokenTemaDaisy;
  sembunyikanNominal?: boolean;
}

function formatRingkasSumbu(nilai: number): string {
  if (nilai >= 1_000_000) {
    return `${(nilai / 1_000_000).toFixed(nilai % 1_000_000 === 0 ? 0 : 1)}jt`;
  }
  if (nilai >= 1_000) {
    return `${Math.round(nilai / 1_000)}rb`;
  }
  return String(Math.round(nilai));
}

export const GrafikArusKas: React.FC<PropsGrafik> = ({
  judulPertanyaan,
  data,
  tema,
  sembunyikanNominal = false,
}) => {
  const nilaiMaks = Math.max(
    100_000,
    ...data.flatMap((d) => [d.pemasukan, d.pengeluaran]),
  );

  const lebarViewBox = 320;
  const tinggiViewBox = 166;
  const batasKiri = 40;
  const batasBawah = 136;
  const areaLebar = lebarViewBox - batasKiri - 10;
  const areaTinggi = 114;

  const jumlahKelompok = Math.max(1, data.length);
  const lebarSlot = areaLebar / jumlahKelompok;
  const lebarBatang = Math.min(14, Math.max(6, lebarSlot * 0.3));

  return (
    <KartuDaisy tema={tema}>
      <View style={gaya.kepala}>
        <Text style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
          {judulPertanyaan}
        </Text>
        <View style={gaya.legendaBaris}>
          <View style={gaya.itemLegenda}>
            <View style={[gaya.kotakLegenda, { backgroundColor: tema.primary }]} />
            <Text style={[gaya.teksLegenda, { color: tema.baseContentMuted, fontFamily: FONT_UI.sedang }]}>
              Masuk
            </Text>
          </View>
          <View style={gaya.itemLegenda}>
            <View style={[gaya.kotakLegenda, { backgroundColor: tema.accent }]} />
            <Text style={[gaya.teksLegenda, { color: tema.baseContentMuted, fontFamily: FONT_UI.sedang }]}>
              Keluar
            </Text>
          </View>
        </View>
      </View>

      {data.length === 0 ? (
        <Text style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 13 }}>
          Belum ada data transaksi untuk digambarkan pada grafik ini.
        </Text>
      ) : (
        <View style={{ width: '100%', aspectRatio: 320 / 166 }}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${lebarViewBox} ${tinggiViewBox}`}>
            {[0, 0.5, 1].map((rasio, idx) => {
              const y = batasBawah - areaTinggi * rasio;
              return (
                <G key={idx}>
                  <Line
                    x1={batasKiri}
                    y1={y}
                    x2={lebarViewBox - 6}
                    y2={y}
                    stroke={tema.base300}
                    strokeWidth="1"
                    strokeDasharray={rasio === 0 ? undefined : '3,3'}
                  />
                  <SvgText
                    x={batasKiri - 6}
                    y={y + 4}
                    fontSize="9.5"
                    fill={tema.baseContentMuted}
                    textAnchor="end"
                  >
                    {sembunyikanNominal ? '•••' : formatRingkasSumbu(nilaiMaks * rasio)}
                  </SvgText>
                </G>
              );
            })}

            {data.map((item, indeks) => {
              const xTengah = batasKiri + lebarSlot * indeks + lebarSlot / 2;
              const tinggiMasuk = Math.max(2, (item.pemasukan / nilaiMaks) * areaTinggi);
              const tinggiKeluar = Math.max(2, (item.pengeluaran / nilaiMaks) * areaTinggi);

              return (
                <G key={`${item.label}_${indeks}`}>
                  <Rect
                    x={xTengah - lebarBatang - 1.5}
                    y={item.pemasukan > 0 ? batasBawah - tinggiMasuk : batasBawah - 2}
                    width={lebarBatang}
                    height={item.pemasukan > 0 ? tinggiMasuk : 2}
                    rx="3"
                    fill={tema.primary}
                  />
                  <Rect
                    x={xTengah + 1.5}
                    y={item.pengeluaran > 0 ? batasBawah - tinggiKeluar : batasBawah - 2}
                    width={lebarBatang}
                    height={item.pengeluaran > 0 ? tinggiKeluar : 2}
                    rx="3"
                    fill={tema.accent}
                  />
                  <SvgText
                    x={xTengah}
                    y={batasBawah + 16}
                    fontSize="9.5"
                    fill={tema.baseContentMuted}
                    textAnchor="middle"
                  >
                    {item.label}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </View>
      )}
    </KartuDaisy>
  );
};

const gaya = StyleSheet.create({
  kepala: {
    marginBottom: 10,
    gap: 6,
  },
  judul: {
    fontSize: 15,
  },
  legendaBaris: {
    flexDirection: 'row',
    gap: 16,
  },
  itemLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kotakLegenda: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  teksLegenda: {
    fontSize: 12,
  },
});
