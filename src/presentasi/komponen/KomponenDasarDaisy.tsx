import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONT_UI, SKALA_RADIUS, TokenTemaDaisy } from '../tema/temaDaisy';
import { IkonAplikasi } from './IkonAplikasi';
import { IndikatorMuatDaisy } from './IndikatorMuatDaisy';

export type VarianTombolDaisy = 'primer' | 'sekunder' | 'aksen' | 'garis' | 'hantu' | 'bahaya';

interface PropsTombol {
  judul: string;
  onPress: () => void;
  tema: TokenTemaDaisy;
  varian?: VarianTombolDaisy;
  ikonKiri?: string;
  sedangMemuat?: boolean;
  nonaktif?: boolean;
  penuh?: boolean;
  ukuranKecil?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export const TombolDaisy: React.FC<PropsTombol> = ({
  judul,
  onPress,
  tema,
  varian = 'primer',
  ikonKiri,
  sedangMemuat = false,
  nonaktif = false,
  penuh = false,
  ukuranKecil = false,
  style,
  accessibilityLabel,
  testID,
}) => {
  const warna = useMemo(() => {
    switch (varian) {
      case 'sekunder':
        return { latar: tema.secondary, teks: tema.secondaryContent, garis: tema.secondary };
      case 'aksen':
        return { latar: tema.accent, teks: tema.accentContent, garis: tema.accent };
      case 'garis':
        return { latar: 'transparent', teks: tema.primary, garis: tema.primary };
      case 'hantu':
        return { latar: tema.base200, teks: tema.baseContent, garis: tema.base300 };
      case 'bahaya':
        return { latar: tema.error, teks: '#F7F5EF', garis: tema.error };
      default:
        return { latar: tema.primary, teks: tema.primaryContent, garis: tema.primary };
    }
  }, [varian, tema]);

  const terkunci = nonaktif || sedangMemuat;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || judul}
      accessibilityState={{ disabled: terkunci, busy: sedangMemuat }}
      disabled={terkunci}
      onPress={onPress}
      style={({ pressed }) => [
        gaya.tombolDasar,
        {
          backgroundColor: warna.latar,
          borderColor: warna.garis,
          borderWidth: varian === 'garis' || varian === 'hantu' ? 1.5 : 0,
          minHeight: ukuranKecil ? 44 : 48,
          paddingHorizontal: ukuranKecil ? 14 : 18,
          opacity: terkunci ? 0.52 : pressed ? 0.84 : 1,
          alignSelf: penuh ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      {sedangMemuat ? (
        <IndikatorMuatDaisy tema={tema} ukuran="kecil" label="" />
      ) : (
        <>
          {ikonKiri ? (
            <View style={gaya.ikonTombol}>
              <IkonAplikasi nama={ikonKiri} ukuran={18} warna={warna.teks} />
            </View>
          ) : null}
          <Text
            numberOfLines={1}
            style={[
              gaya.teksTombol,
              {
                color: warna.teks,
                fontFamily: FONT_UI.semiTebal,
                fontSize: ukuranKecil ? 13.5 : 15,
              },
            ]}
          >
            {judul}
          </Text>
        </>
      )}
    </Pressable>
  );
};

interface PropsKartu {
  tema: TokenTemaDaisy;
  children: React.ReactNode;
  latarSekunder?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export const KartuDaisy: React.FC<PropsKartu> = ({
  tema,
  children,
  latarSekunder = false,
  onPress,
  style,
  accessibilityLabel,
}) => {
  const konten = (
    <View
      style={[
        gaya.kartu,
        {
          backgroundColor: latarSekunder ? tema.base200 : tema.base100,
          borderColor: tema.base300,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}
      >
        {konten}
      </Pressable>
    );
  }
  return konten;
};

interface PropsInputTeks extends TextInputProps {
  label: string;
  tema: TokenTemaDaisy;
  pesanError?: string;
  petunjuk?: string;
  wajib?: boolean;
}

export const InputTeksDaisy: React.FC<PropsInputTeks> = ({
  label,
  tema,
  pesanError,
  petunjuk,
  wajib = false,
  style,
  ...propertiInput
}) => {
  const [sedangFokus, setSedangFokus] = useState(false);

  return (
    <View style={gaya.grupInput}>
      <Text style={[gaya.labelInput, { color: tema.baseContent, fontFamily: FONT_UI.semiTebal }]}>
        {label}
        {wajib ? <Text style={{ color: tema.error }}> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={tema.baseContentMuted}
        onFocus={(e) => {
          setSedangFokus(true);
          propertiInput.onFocus?.(e);
        }}
        onBlur={(e) => {
          setSedangFokus(false);
          propertiInput.onBlur?.(e);
        }}
        style={[
          gaya.kotakInput,
          {
            backgroundColor: tema.base200,
            color: tema.baseContent,
            borderColor: pesanError
              ? tema.error
              : sedangFokus
                ? tema.primary
                : tema.base300,
            borderWidth: sedangFokus || pesanError ? 2 : 1.2,
            fontFamily: FONT_UI.reguler,
          },
          style,
        ]}
        {...propertiInput}
      />
      {pesanError ? (
        <View style={gaya.barisPesanError}>
          <IkonAplikasi nama="peringatan" ukuran={14} warna={tema.error} />
          <Text style={[gaya.teksError, { color: tema.error, fontFamily: FONT_UI.sedang }]}>
            {pesanError}
          </Text>
        </View>
      ) : petunjuk ? (
        <Text style={[gaya.teksPetunjuk, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          {petunjuk}
        </Text>
      ) : null}
    </View>
  );
};

interface PropsInputNominal {
  label: string;
  nilai: string;
  onChangeNilai: (nilaiBaru: string) => void;
  tema: TokenTemaDaisy;
  pesanError?: string;
  tampilkanPintasan?: boolean;
}

export const InputNominalRupiahDaisy: React.FC<PropsInputNominal> = ({
  label,
  nilai,
  onChangeNilai,
  tema,
  pesanError,
  tampilkanPintasan = true,
}) => {
  const [sedangFokus, setSedangFokus] = useState(false);

  const terformatPratinjau = useMemo(() => {
    const angkaBersih = nilai.replace(/[^\d]/g, '');
    if (!angkaBersih) {
      return '';
    }
    return `Rp ${angkaBersih.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  }, [nilai]);

  const tambahNominal = (tambahan: number) => {
    const sekarang = Number(nilai.replace(/[^\d]/g, '') || '0');
    onChangeNilai(String(sekarang + tambahan));
  };

  return (
    <View style={gaya.grupInput}>
      <View style={gaya.kepalaNominal}>
        <Text style={[gaya.labelInput, { color: tema.baseContent, fontFamily: FONT_UI.semiTebal }]}>
          {label} <Text style={{ color: tema.error }}>*</Text>
        </Text>
        {Boolean(terformatPratinjau) && (
          <Text
            style={{
              color: tema.primary,
              fontFamily: FONT_UI.monoSedang,
              fontSize: 13,
            }}
          >
            {terformatPratinjau}
          </Text>
        )}
      </View>
      <View
        style={[
          gaya.kotakNominal,
          {
            backgroundColor: tema.base200,
            borderColor: pesanError ? tema.error : sedangFokus ? tema.primary : tema.base300,
            borderWidth: sedangFokus || pesanError ? 2 : 1.2,
          },
        ]}
      >
        <Text style={[gaya.awalanRp, { color: tema.baseContentMuted, fontFamily: FONT_UI.monoTebal }]}>
          Rp
        </Text>
        <TextInput
          value={nilai}
          onChangeText={(teks) => onChangeNilai(teks.replace(/[^\d.,]/g, ''))}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={tema.baseContentMuted}
          onFocus={() => setSedangFokus(true)}
          onBlur={() => setSedangFokus(false)}
          accessibilityLabel={label}
          style={[
            gaya.inputNominalDalam,
            { color: tema.baseContent, fontFamily: FONT_UI.monoTebal },
          ]}
        />
      </View>
      {tampilkanPintasan && (
        <View style={gaya.barisPintasanNominal}>
          {[
            { label: '+10rb', nilai: 10000 },
            { label: '+50rb', nilai: 50000 },
            { label: '+100rb', nilai: 100000 },
            { label: '+500rb', nilai: 500000 },
          ].map((item) => (
            <Pressable
              key={item.label}
              accessibilityRole="button"
              accessibilityLabel={`Tambah ${item.label}`}
              onPress={() => tambahNominal(item.nilai)}
              style={({ pressed }) => [
                gaya.chipPintasan,
                {
                  backgroundColor: tema.base200,
                  borderColor: tema.base300,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Text style={{ color: tema.baseContent, fontFamily: FONT_UI.sedang, fontSize: 12 }}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      {pesanError ? (
        <View style={gaya.barisPesanError}>
          <IkonAplikasi nama="peringatan" ukuran={14} warna={tema.error} />
          <Text style={[gaya.teksError, { color: tema.error, fontFamily: FONT_UI.sedang }]}>
            {pesanError}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export interface OpsiDropdown {
  nilai: string;
  judul: string;
  subjudul?: string;
  ikon?: string;
  warna?: string;
}

interface PropsDropdown {
  label: string;
  opsi: OpsiDropdown[];
  nilaiTerpilih: string | null;
  onPilih: (nilai: string) => void;
  tema: TokenTemaDaisy;
  placeholder?: string;
}

export const DropdownPemilihDaisy: React.FC<PropsDropdown> = ({
  label,
  opsi,
  nilaiTerpilih,
  onPilih,
  tema,
  placeholder = 'Pilih salah satu...',
}) => {
  const [terbuka, setTerbuka] = useState(false);
  const terpilih = opsi.find((o) => o.nilai === nilaiTerpilih);

  return (
    <View style={gaya.grupInput}>
      <Text style={[gaya.labelInput, { color: tema.baseContent, fontFamily: FONT_UI.semiTebal }]}>
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${terpilih?.judul ?? placeholder}`}
        onPress={() => setTerbuka(true)}
        style={({ pressed }) => [
          gaya.kotakDropdown,
          {
            backgroundColor: tema.base200,
            borderColor: tema.base300,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={gaya.kiriDropdown}>
          {terpilih?.ikon ? (
            <View
              style={[
                gaya.bulatIkonKecil,
                { backgroundColor: (terpilih.warna || tema.primary) + '20' },
              ]}
            >
              <IkonAplikasi nama={terpilih.ikon} ukuran={16} warna={terpilih.warna || tema.primary} />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{
                color: terpilih ? tema.baseContent : tema.baseContentMuted,
                fontFamily: FONT_UI.sedang,
                fontSize: 14.5,
              }}
            >
              {terpilih?.judul ?? placeholder}
            </Text>
            {terpilih?.subjudul ? (
              <Text
                numberOfLines={1}
                style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12 }}
              >
                {terpilih.subjudul}
              </Text>
            ) : null}
          </View>
        </View>
        <IkonAplikasi nama="panah_kanan" ukuran={18} warna={tema.baseContentMuted} />
      </Pressable>

      <LembarBawahDaisy
        terbuka={terbuka}
        onTutup={() => setTerbuka(false)}
        judul={label}
        tema={tema}
      >
        <ScrollView style={{ maxHeight: 380 }}>
          {opsi.map((item) => {
            const aktif = item.nilai === nilaiTerpilih;
            return (
              <Pressable
                key={item.nilai}
                accessibilityRole="button"
                accessibilityState={{ selected: aktif }}
                onPress={() => {
                  onPilih(item.nilai);
                  setTerbuka(false);
                }}
                style={({ pressed }) => [
                  gaya.opsiSheet,
                  {
                    backgroundColor: aktif ? tema.primary + '16' : 'transparent',
                    borderColor: tema.base300,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View style={gaya.kiriDropdown}>
                  {item.ikon ? (
                    <View
                      style={[
                        gaya.bulatIkonKecil,
                        { backgroundColor: (item.warna || tema.primary) + '22' },
                      ]}
                    >
                      <IkonAplikasi nama={item.ikon} ukuran={17} warna={item.warna || tema.primary} />
                    </View>
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: tema.baseContent,
                        fontFamily: aktif ? FONT_UI.tebal : FONT_UI.sedang,
                        fontSize: 15,
                      }}
                    >
                      {item.judul}
                    </Text>
                    {item.subjudul ? (
                      <Text
                        style={{
                          color: tema.baseContentMuted,
                          fontFamily: FONT_UI.reguler,
                          fontSize: 12.5,
                        }}
                      >
                        {item.subjudul}
                      </Text>
                    ) : null}
                  </View>
                </View>
                {aktif ? <IkonAplikasi nama="centang" ukuran={18} warna={tema.primary} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </LembarBawahDaisy>
    </View>
  );
};

interface PropsLencana {
  teks: string;
  tema: TokenTemaDaisy;
  varian?: 'netral' | 'sukses' | 'peringatan' | 'bahaya' | 'info' | 'aksen';
  ikon?: string;
}

export const LencanaDaisy: React.FC<PropsLencana> = ({
  teks,
  tema,
  varian = 'netral',
  ikon,
}) => {
  const skema = useMemo(() => {
    switch (varian) {
      case 'sukses':
        return { latar: tema.successSoft, teks: tema.successContent };
      case 'peringatan':
        return { latar: tema.warningSoft, teks: tema.warningContent };
      case 'bahaya':
        return { latar: tema.errorSoft, teks: tema.errorContent };
      case 'info':
        return { latar: tema.infoSoft, teks: tema.infoContent };
      case 'aksen':
        return { latar: tema.accent + '20', teks: tema.accent };
      default:
        return { latar: tema.base200, teks: tema.baseContent };
    }
  }, [varian, tema]);

  return (
    <View style={[gaya.lencana, { backgroundColor: skema.latar }]}>
      {ikon ? <IkonAplikasi nama={ikon} ukuran={13} warna={skema.teks} /> : null}
      <Text style={[gaya.teksLencana, { color: skema.teks, fontFamily: FONT_UI.semiTebal }]}>
        {teks}
      </Text>
    </View>
  );
};

interface PropsKeadaanKosong {
  tema: TokenTemaDaisy;
  judul: string;
  penjelasan: string;
  ikon?: string;
  labelAksi?: string;
  onAksi?: () => void;
}

export const KeadaanKosongDaisy: React.FC<PropsKeadaanKosong> = ({
  tema,
  judul,
  penjelasan,
  ikon = 'catatan',
  labelAksi,
  onAksi,
}) => (
  <KartuDaisy tema={tema} latarSekunder style={gaya.kotakKeadaan}>
    <View style={[gaya.lingkaranKosong, { backgroundColor: tema.base100, borderColor: tema.base300 }]}>
      <IkonAplikasi nama={ikon} ukuran={26} warna={tema.primary} />
    </View>
    <Text style={[gaya.judulKeadaan, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
      {judul}
    </Text>
    <Text style={[gaya.subKeadaan, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
      {penjelasan}
    </Text>
    {labelAksi && onAksi ? (
      <TombolDaisy
        judul={labelAksi}
        onPress={onAksi}
        tema={tema}
        varian="primer"
        ukuranKecil
        style={{ marginTop: 14 }}
      />
    ) : null}
  </KartuDaisy>
);

interface PropsKeadaanError {
  tema: TokenTemaDaisy;
  pesan: string;
  onCobaLagi?: () => void;
}

export const KeadaanErrorDaisy: React.FC<PropsKeadaanError> = ({ tema, pesan, onCobaLagi }) => (
  <KartuDaisy tema={tema} style={[gaya.kotakKeadaan, { borderColor: tema.error }]}>
    <View style={[gaya.lingkaranKosong, { backgroundColor: tema.errorSoft, borderColor: tema.error }]}>
      <IkonAplikasi nama="peringatan" ukuran={26} warna={tema.errorContent} />
    </View>
    <Text style={[gaya.judulKeadaan, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
      Gagal Memuat Data
    </Text>
    <Text style={[gaya.subKeadaan, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
      {pesan}
    </Text>
    {onCobaLagi ? (
      <TombolDaisy
        judul="Muat Ulang"
        onPress={onCobaLagi}
        tema={tema}
        varian="bahaya"
        ukuranKecil
        style={{ marginTop: 14 }}
      />
    ) : null}
  </KartuDaisy>
);

interface PropsDialogKonfirmasi {
  terbuka: boolean;
  judul: string;
  pesan: string;
  labelSetuju?: string;
  labelBatal?: string;
  bahaya?: boolean;
  sedangProses?: boolean;
  onSetuju: () => void;
  onBatal: () => void;
  tema: TokenTemaDaisy;
}

export const DialogKonfirmasiDaisy: React.FC<PropsDialogKonfirmasi> = ({
  terbuka,
  judul,
  pesan,
  labelSetuju = 'Lanjutkan',
  labelBatal = 'Batal',
  bahaya = false,
  sedangProses = false,
  onSetuju,
  onBatal,
  tema,
}) => (
  <Modal visible={terbuka} transparent animationType="fade" onRequestClose={onBatal}>
    <View style={gaya.latarModal}>
      <View
        style={[
          gaya.isiDialog,
          { backgroundColor: tema.base100, borderColor: tema.base300 },
        ]}
      >
        <Text style={[gaya.judulDialog, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
          {judul}
        </Text>
        <Text style={[gaya.pesanDialog, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          {pesan}
        </Text>
        <View style={gaya.barisTombolDialog}>
          <TombolDaisy
            judul={labelBatal}
            onPress={onBatal}
            tema={tema}
            varian="hantu"
            ukuranKecil
            style={{ flex: 1 }}
            nonaktif={sedangProses}
          />
          <TombolDaisy
            judul={labelSetuju}
            onPress={onSetuju}
            tema={tema}
            varian={bahaya ? 'bahaya' : 'primer'}
            ukuranKecil
            sedangMemuat={sedangProses}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </View>
  </Modal>
);

interface PropsLembarBawah {
  terbuka: boolean;
  onTutup: () => void;
  judul: string;
  tema: TokenTemaDaisy;
  children: React.ReactNode;
}

export const LembarBawahDaisy: React.FC<PropsLembarBawah> = ({
  terbuka,
  onTutup,
  judul,
  tema,
  children,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={terbuka} transparent animationType="slide" onRequestClose={onTutup}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={gaya.wadahSheet}
      >
        <Pressable style={gaya.backdropSheet} onPress={onTutup} accessibilityLabel="Tutup panel" />
        <View
          style={[
            gaya.isiSheet,
            {
              backgroundColor: tema.base100,
              borderColor: tema.base300,
              paddingBottom: Math.max(20, insets.bottom + 12),
            },
          ]}
        >
          <View style={[gaya.peganganSheet, { backgroundColor: tema.base300 }]} />
          <View style={gaya.kepalaSheet}>
            <Text style={[gaya.judulSheet, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
              {judul}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tutup ${judul}`}
              onPress={onTutup}
              style={gaya.tombolTutupSheet}
            >
              <IkonAplikasi nama="tutup" ukuran={20} warna={tema.baseContent} />
            </Pressable>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

interface PropsKepalaHalaman {
  judul: string;
  subjudul?: string;
  tema: TokenTemaDaisy;
  onKembali?: () => void;
  kanan?: React.ReactNode;
}

export const KepalaHalamanDaisy: React.FC<PropsKepalaHalaman> = ({
  judul,
  subjudul,
  tema,
  onKembali,
  kanan,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        gaya.kepalaHalaman,
        {
          paddingTop: Math.max(12, insets.top + 8),
          backgroundColor: tema.base100,
          borderBottomColor: tema.base300,
        },
      ]}
    >
      <View style={gaya.kiriKepala}>
        {onKembali ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={onKembali}
            style={({ pressed }) => [
              gaya.tombolKembali,
              { backgroundColor: tema.base200, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <IkonAplikasi nama="kembali" ukuran={20} warna={tema.baseContent} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={[gaya.judulHalaman, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}
          >
            {judul}
          </Text>
          {subjudul ? (
            <Text
              numberOfLines={1}
              style={{ color: tema.baseContentMuted, fontFamily: FONT_UI.reguler, fontSize: 12.5 }}
            >
              {subjudul}
            </Text>
          ) : null}
        </View>
      </View>
      {kanan ? <View style={{ marginLeft: 8 }}>{kanan}</View> : null}
    </View>
  );
};

const gaya = StyleSheet.create({
  tombolDasar: {
    borderRadius: SKALA_RADIUS.tombol,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikonTombol: {
    marginRight: 8,
  },
  teksTombol: {
    letterSpacing: 0.1,
  },
  kartu: {
    borderRadius: SKALA_RADIUS.kotak,
    borderWidth: 1,
    padding: 16,
  },
  grupInput: {
    marginBottom: 14,
  },
  labelInput: {
    fontSize: 13.5,
    marginBottom: 6,
  },
  kotakInput: {
    minHeight: 48,
    borderRadius: SKALA_RADIUS.input,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  barisPesanError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  teksError: {
    fontSize: 12.5,
    flex: 1,
  },
  teksPetunjuk: {
    fontSize: 12,
    marginTop: 4,
  },
  kepalaNominal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  kotakNominal: {
    minHeight: 54,
    borderRadius: SKALA_RADIUS.input,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  awalanRp: {
    fontSize: 18,
    marginRight: 8,
  },
  inputNominalDalam: {
    flex: 1,
    fontSize: 20,
    paddingVertical: 10,
  },
  barisPintasanNominal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chipPintasan: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: SKALA_RADIUS.lencana,
    borderWidth: 1,
    justifyContent: 'center',
  },
  kotakDropdown: {
    minHeight: 50,
    borderRadius: SKALA_RADIUS.input,
    borderWidth: 1.2,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kiriDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  bulatIkonKecil: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opsiSheet: {
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: SKALA_RADIUS.kartuKecil,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  lencana: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: SKALA_RADIUS.lencana,
    alignSelf: 'flex-start',
  },
  teksLencana: {
    fontSize: 12,
  },
  kotakKeadaan: {
    alignItems: 'center',
    paddingVertical: 26,
    paddingHorizontal: 18,
  },
  lingkaranKosong: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  judulKeadaan: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 6,
  },
  subKeadaan: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  latarModal: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 22, 0.56)',
    justifyContent: 'center',
    padding: 20,
  },
  isiDialog: {
    borderRadius: SKALA_RADIUS.kotak,
    borderWidth: 1,
    padding: 20,
  },
  judulDialog: {
    fontSize: 17,
    marginBottom: 8,
  },
  pesanDialog: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },
  barisTombolDialog: {
    flexDirection: 'row',
    gap: 10,
  },
  wadahSheet: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropSheet: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 22, 0.45)',
  },
  isiSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    maxHeight: '86%',
  },
  peganganSheet: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  kepalaSheet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  judulSheet: {
    fontSize: 17,
    flex: 1,
  },
  tombolTutupSheet: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kepalaHalaman: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kiriKepala: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  tombolKembali: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  judulHalaman: {
    fontSize: 19,
  },
});
