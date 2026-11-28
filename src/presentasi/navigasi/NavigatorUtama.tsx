import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAplikasi } from '../konteks/KonteksAplikasi';
import { IkonAplikasi } from '../komponen/IkonAplikasi';
import { FONT_UI } from '../tema/temaDaisy';
import { HalamanAnggaran } from '../halaman/HalamanAnggaran';
import { HalamanBackupRestore } from '../halaman/HalamanBackupRestore';
import { HalamanBeranda } from '../halaman/HalamanBeranda';
import { HalamanDaftarTransaksi } from '../halaman/HalamanDaftarTransaksi';
import { HalamanDetailTransaksi } from '../halaman/HalamanDetailTransaksi';
import { HalamanDompet } from '../halaman/HalamanDompet';
import { HalamanFiturTambahan } from '../halaman/HalamanFiturTambahan';
import { HalamanFormTransaksi } from '../halaman/HalamanFormTransaksi';
import { HalamanKategori } from '../halaman/HalamanKategori';
import { HalamanKunciPin } from '../halaman/HalamanKunciPin';
import { HalamanLaporan } from '../halaman/HalamanLaporan';
import { HalamanOnboarding } from '../halaman/HalamanOnboarding';
import { HalamanPengaturan } from '../halaman/HalamanPengaturan';
import { HalamanTentang } from '../halaman/HalamanTentang';
import { HalamanUmkm } from '../halaman/HalamanUmkm';
import { HalamanUtangPiutang } from '../halaman/HalamanUtangPiutang';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabNavigasiBawah: React.FC = () => {
  const { tema } = useAplikasi();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigation }) => (
        <View
          style={[
            gaya.wadahTab,
            {
              backgroundColor: tema.base100,
              borderTopColor: tema.base300,
              paddingBottom: Math.max(8, insets.bottom),
            },
          ]}
        >
          {state.routes.map((rute, index) => {
            const fokus = state.index === index;
            const labelMap: Record<string, { label: string; ikon: string }> = {
              TabBeranda: { label: 'Beranda', ikon: 'beranda' },
              TabTransaksi: { label: 'Transaksi', ikon: 'transaksi' },
              TabCatat: { label: 'Catat', ikon: 'tambah' },
              TabLaporan: { label: 'Laporan', ikon: 'laporan' },
              TabPengaturan: { label: 'Pengaturan', ikon: 'pengaturan' },
            };
            const info = labelMap[rute.name] ?? { label: rute.name, ikon: 'info' };
            const adalahTombolUtama = rute.name === 'TabCatat';

            return (
              <Pressable
                key={rute.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: fokus }}
                accessibilityLabel={adalahTombolUtama ? 'Tambah Transaksi Baru' : info.label}
                onPress={() => navigation.navigate(rute.name)}
                style={({ pressed }) => [
                  gaya.itemTab,
                  adalahTombolUtama && {
                    backgroundColor: tema.accent,
                    borderRadius: 14,
                    marginHorizontal: 4,
                    minHeight: 46,
                  },
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <IkonAplikasi
                  nama={info.ikon}
                  ukuran={adalahTombolUtama ? 21 : 20}
                  warna={
                    adalahTombolUtama
                      ? tema.accentContent
                      : fokus
                        ? tema.primary
                        : tema.baseContentMuted
                  }
                />
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 11,
                    marginTop: 2,
                    color: adalahTombolUtama
                      ? tema.accentContent
                      : fokus
                        ? tema.primary
                        : tema.baseContentMuted,
                    fontFamily: fokus || adalahTombolUtama ? FONT_UI.tebal : FONT_UI.sedang,
                  }}
                >
                  {info.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    >
      <Tab.Screen name="TabBeranda" component={HalamanBeranda} />
      <Tab.Screen name="TabTransaksi" component={HalamanDaftarTransaksi} />
      <Tab.Screen name="TabCatat" component={HalamanFormTransaksi} />
      <Tab.Screen name="TabLaporan" component={HalamanLaporan} />
      <Tab.Screen name="TabPengaturan" component={HalamanPengaturan} />
    </Tab.Navigator>
  );
};

export const NavigatorUtama: React.FC = () => {
  const { profilAktif, pinTerkunci } = useAplikasi();

  if (!profilAktif || !profilAktif.sudahOnboarding) {
    return <HalamanOnboarding />;
  }

  if (pinTerkunci) {
    return <HalamanKunciPin />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Utama" component={TabNavigasiBawah} />
        <Stack.Screen name="HalamanDetailTransaksi" component={HalamanDetailTransaksi} />
        <Stack.Screen name="HalamanDompet" component={HalamanDompet} />
        <Stack.Screen name="HalamanKategori" component={HalamanKategori} />
        <Stack.Screen name="HalamanAnggaran" component={HalamanAnggaran} />
        <Stack.Screen name="HalamanUtangPiutang" component={HalamanUtangPiutang} />
        <Stack.Screen name="HalamanUmkm" component={HalamanUmkm} />
        <Stack.Screen name="HalamanFiturTambahan" component={HalamanFiturTambahan} />
        <Stack.Screen name="HalamanBackupRestore" component={HalamanBackupRestore} />
        <Stack.Screen name="HalamanTentang" component={HalamanTentang} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const gaya = StyleSheet.create({
  wadahTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
    paddingHorizontal: 6,
    borderTopWidth: 1,
  },
  itemTab: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
});
