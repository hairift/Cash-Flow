import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { FONT_UI, TokenTemaDaisy } from '../tema/temaDaisy';

interface PropsIndikatorMuat {
  tema: TokenTemaDaisy;
  label?: string;
  ukuran?: 'kecil' | 'sedang' | 'penuh';
}

/**
 * Ikon pemuatan resmi KasTera dengan cincin buku kas berputar dan penghormatan aksesibilitas reduce-motion.
 */
export const IndikatorMuatDaisy: React.FC<PropsIndikatorMuat> = ({
  tema,
  label = 'Memuat catatan keuangan...',
  ukuran = 'sedang',
}) => {
  const rotasi = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let aktif = true;
    let animasi: Animated.CompositeAnimation | null = null;

    AccessibilityInfo.isReduceMotionEnabled().then((dikurangi) => {
      if (!aktif || dikurangi) {
        return;
      }
      animasi = Animated.loop(
        Animated.timing(rotasi, {
          toValue: 1,
          duration: 1050,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      animasi.start();
    });

    return () => {
      aktif = false;
      animasi?.stop();
    };
  }, [rotasi]);

  const putaran = rotasi.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const dimensiIkon = ukuran === 'kecil' ? 24 : ukuran === 'penuh' ? 48 : 36;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[
        gaya.wadah,
        ukuran === 'penuh' && { flex: 1, backgroundColor: tema.base100, padding: 24 },
      ]}
    >
      <View style={[gaya.bingkaiIkon, { width: dimensiIkon + 12, height: dimensiIkon + 12 }]}>
        <Animated.View style={{ transform: [{ rotate: putaran }] }}>
          <Svg width={dimensiIkon} height={dimensiIkon} viewBox="0 0 40 40" fill="none">
            <Circle
              cx="20"
              cy="20"
              r="16"
              stroke={tema.base300}
              strokeWidth="3.5"
            />
            <Path
              d="M20 4C28.8366 4 36 11.1634 36 20"
              stroke={tema.primary}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <Path
              d="M8.7 8.7C11.6 5.8 15.6 4 20 4"
              stroke={tema.accent}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>
        {ukuran !== 'kecil' && (
          <View style={[gaya.titikTengah, { backgroundColor: tema.primary }]} />
        )}
      </View>
      {Boolean(label) && ukuran !== 'kecil' && (
        <Text
          style={[
            gaya.teksLabel,
            { color: tema.baseContentMuted, fontFamily: FONT_UI.sedang },
          ]}
        >
          {label}
        </Text>
      )}
    </View>
  );
};

const gaya = StyleSheet.create({
  wadah: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  bingkaiIkon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titikTengah: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  teksLabel: {
    marginTop: 10,
    fontSize: 13,
    textAlign: 'center',
  },
});
