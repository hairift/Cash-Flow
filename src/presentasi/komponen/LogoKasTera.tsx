import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

interface PropsLogo {
  ukuran?: number;
  warnaUtama?: string;
  warnaAksen?: string;
  warnaHalaman?: string;
}

/**
 * Logo resmi KasTera: buku kas terbuka yang membentuk monogram huruf K dengan pita penanda terakota.
 */
export const LogoKasTera: React.FC<PropsLogo> = ({
  ukuran = 40,
  warnaUtama = '#145340',
  warnaAksen = '#A84414',
  warnaHalaman = '#F7F5EF',
}) => {
  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 64 64" fill="none">
      <Rect x="4" y="4" width="56" height="56" rx="14" fill={warnaHalaman} />
      {/* Punggung dan halaman kiri buku kas */}
      <Path
        d="M16 18L22 20.5V48L16 45.5V18Z"
        fill={warnaUtama}
      />
      <Path
        d="M23.5 18.5L36 13V40.5L23.5 46V18.5Z"
        stroke={warnaUtama}
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill={warnaHalaman}
      />
      {/* Pita penanda buku berwarna terakota */}
      <Path
        d="M39 14H45V23L42 20.5L39 23V14Z"
        fill={warnaAksen}
      />
      {/* Halaman kanan membentuk huruf K geometris */}
      <Path
        d="M24 23H47L33.5 36L47 45.5L24 50V23Z"
        fill={warnaUtama}
      />
      <Path
        d="M29.5 34.5L37.5 27.5"
        stroke={warnaHalaman}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <Circle cx="30" cy="34.5" r="1.4" fill={warnaHalaman} />
    </Svg>
  );
};
