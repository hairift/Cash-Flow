import React, { useEffect } from 'react';
import { View } from 'react-native';
import {
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold,
} from '@expo-google-fonts/ibm-plex-mono';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { IndikatorMuatDaisy } from './komponen/IndikatorMuatDaisy';
import { KeadaanErrorDaisy } from './komponen/KomponenDasarDaisy';
import { PenyediaKonteksAplikasi, useAplikasi } from './konteks/KonteksAplikasi';
import { NavigatorUtama } from './navigasi/NavigatorUtama';
import { TEMA_TERANG_DAISY } from './tema/temaDaisy';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Abaikan apabila splash screen sudah ditutup lebih awal
});

const AkarDenganKonteks: React.FC<{ fontSiap: boolean }> = ({ fontSiap }) => {
  const { sedangInisialisasi, galatInisialisasi, tema, segarkanAplikasi } = useAplikasi();

  useEffect(() => {
    if (fontSiap && !sedangInisialisasi) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontSiap, sedangInisialisasi]);

  if (!fontSiap || sedangInisialisasi) {
    return (
      <IndikatorMuatDaisy
        tema={TEMA_TERANG_DAISY}
        ukuran="penuh"
        label="Membuka KasTera & menyiapkan database..."
      />
    );
  }

  if (galatInisialisasi) {
    return (
      <View style={{ flex: 1, backgroundColor: tema.base100, justifyContent: 'center', padding: 20 }}>
        <KeadaanErrorDaisy
          tema={tema}
          pesan={galatInisialisasi}
          onCobaLagi={segarkanAplikasi}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={tema.nama === 'gelap' ? 'light' : 'dark'} />
      <NavigatorUtama />
    </>
  );
};

export default function AplikasiUtama() {
  const [fontSiap] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold,
  });

  return (
    <SafeAreaProvider>
      <PenyediaKonteksAplikasi>
        <AkarDenganKonteks fontSiap={fontSiap} />
      </PenyediaKonteksAplikasi>
    </SafeAreaProvider>
  );
}
