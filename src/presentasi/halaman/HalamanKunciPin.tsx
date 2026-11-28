import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { InputTeksDaisy, TombolDaisy } from '../komponen/KomponenDasarDaisy';
import { LogoKasTera } from '../komponen/LogoKasTera';
import { FONT_UI } from '../tema/temaDaisy';

export const HalamanKunciPin: React.FC = () => {
  const { tema, kontainer, profilAktif, bukaKunciPin } = useAplikasi();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [memeriksa, setMemeriksa] = useState(false);

  const cekPin = async () => {
    if (!kontainer) {
      return;
    }
    if (pin.length < 4) {
      setError('Masukkan minimal 4 digit PIN keamanan Anda.');
      return;
    }
    setMemeriksa(true);
    setError(undefined);
    const sah = await kontainer.layananKeamanan.verifikasiPin(pin);
    setMemeriksa(false);
    if (sah) {
      bukaKunciPin();
    } else {
      setError('PIN tidak cocok. Silakan periksa kembali.');
      setPin('');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[gaya.wadah, { backgroundColor: tema.base100 }]}
    >
      <View style={gaya.pusat}>
        <LogoKasTera
          ukuran={60}
          warnaUtama={tema.primary}
          warnaAksen={tema.accent}
          warnaHalaman={tema.base200}
        />
        <Text style={[gaya.judul, { color: tema.baseContent, fontFamily: FONT_UI.tebal }]}>
          KasTera Terkunci
        </Text>
        <Text style={[gaya.subjudul, { color: tema.baseContentMuted, fontFamily: FONT_UI.reguler }]}>
          Masukkan PIN untuk membuka catatan keuangan {profilAktif?.namaPengguna ?? 'Anda'}.
        </Text>

        <View style={{ width: '100%', marginTop: 18 }}>
          <InputTeksDaisy
            label="PIN Keamanan (4-6 Digit)"
            tema={tema}
            value={pin}
            onChangeText={(t) => setPin(t.replace(/[^\d]/g, '').slice(0, 6))}
            keyboardType="number-pad"
            secureTextEntry
            placeholder="••••"
            pesanError={error}
            onSubmitEditing={cekPin}
          />
          <TombolDaisy
            judul="Buka Buku Kas"
            onPress={cekPin}
            tema={tema}
            varian="primer"
            ikonKiri="kunci"
            sedangMemuat={memeriksa}
            penuh
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const gaya = StyleSheet.create({
  wadah: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  pusat: {
    alignItems: 'center',
    maxWidth: 360,
    width: '100%',
    alignSelf: 'center',
  },
  judul: {
    fontSize: 22,
    marginTop: 16,
  },
  subjudul: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 6,
  },
});
