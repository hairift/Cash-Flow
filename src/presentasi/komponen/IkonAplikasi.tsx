import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type NamaIkonAplikasi =
  | 'beranda'
  | 'transaksi'
  | 'tambah'
  | 'laporan'
  | 'pengaturan'
  | 'dompet'
  | 'tunai'
  | 'bank'
  | 'ponsel'
  | 'toko'
  | 'transfer'
  | 'masuk'
  | 'keluar'
  | 'mata_buka'
  | 'mata_tutup'
  | 'cari'
  | 'filter'
  | 'kalender'
  | 'anggaran'
  | 'utang'
  | 'piutang'
  | 'kotak'
  | 'ekspor'
  | 'cadangan'
  | 'kunci'
  | 'tema'
  | 'info'
  | 'lonceng'
  | 'kamera'
  | 'centang'
  | 'peringatan'
  | 'hapus'
  | 'ubah'
  | 'tutup'
  | 'kembali'
  | 'panah_kanan'
  | 'grafik'
  | 'koin'
  | 'hadiah'
  | 'proyek'
  | 'tag'
  | 'keranjang'
  | 'makanan'
  | 'transport'
  | 'listrik'
  | 'internet'
  | 'buku'
  | 'kesehatan'
  | 'operasional'
  | 'orang'
  | 'gedung'
  | 'hiburan'
  | 'donasi'
  | 'brankas'
  | 'tabungan'
  | 'berulang'
  | 'catatan'
  | 'aset';

interface PropsIkon {
  nama: string;
  ukuran?: number;
  warna?: string;
}

/**
 * Kumpulan ikon vektor geometris khusus bertema pembukuan dan keuangan Indonesia.
 * Menghindari penggunaan emoji teks maupun set ikon generik yang tidak seragam.
 */
export const IkonAplikasi: React.FC<PropsIkon> = ({
  nama,
  ukuran = 20,
  warna = '#16211E',
}) => {
  const sw = 1.9;
  const common = {
    stroke: warna,
    strokeWidth: sw,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const renderJalur = () => {
    switch (nama) {
      case 'beranda':
        return (
          <>
            <Path d="M4 11.5L12 5L20 11.5V19.5C20 20.1 19.5 20.5 19 20.5H5C4.5 20.5 4 20.1 4 19.5V11.5Z" {...common} />
            <Path d="M9.5 20.5V14.5H14.5V20.5" {...common} />
          </>
        );
      case 'transaksi':
      case 'berulang':
        return (
          <>
            <Rect x="4" y="5" width="16" height="14" rx="2.5" {...common} />
            <Line x1="8" y1="10" x2="16" y2="10" {...common} />
            <Line x1="8" y1="14" x2="13" y2="14" {...common} />
          </>
        );
      case 'tambah':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="19" {...common} strokeWidth={2.3} />
            <Line x1="5" y1="12" x2="19" y2="12" {...common} strokeWidth={2.3} />
          </>
        );
      case 'laporan':
      case 'grafik':
        return (
          <>
            <Line x1="4" y1="19" x2="20" y2="19" {...common} />
            <Rect x="6" y="12" width="3" height="7" rx="1" {...common} />
            <Rect x="10.5" y="8" width="3" height="11" rx="1" {...common} />
            <Rect x="15" y="5" width="3" height="14" rx="1" {...common} />
          </>
        );
      case 'pengaturan':
        return (
          <>
            <Circle cx="12" cy="12" r="3" {...common} />
            <Path d="M12 4V6M12 18V20M4 12H6M18 12H20M6.3 6.3L7.8 7.8M16.2 16.2L17.7 17.7M17.7 6.3L16.2 7.8M7.8 16.2L6.3 17.7" {...common} />
          </>
        );
      case 'dompet':
      case 'tunai':
      case 'brankas':
        return (
          <>
            <Rect x="3.5" y="6" width="17" height="12.5" rx="2.5" {...common} />
            <Path d="M15.5 11H20.5V14.5H15.5C14.7 14.5 14 13.8 14 13V12.5C14 11.7 14.7 11 15.5 11Z" {...common} />
          </>
        );
      case 'bank':
      case 'gedung':
        return (
          <>
            <Path d="M3.5 9.5L12 4.5L20.5 9.5H3.5Z" {...common} />
            <Line x1="6.5" y1="9.5" x2="6.5" y2="17" {...common} />
            <Line x1="12" y1="9.5" x2="12" y2="17" {...common} />
            <Line x1="17.5" y1="9.5" x2="17.5" y2="17" {...common} />
            <Line x1="4" y1="19.5" x2="20" y2="19.5" {...common} />
          </>
        );
      case 'ponsel':
      case 'internet':
        return (
          <>
            <Rect x="7" y="3.5" width="10" height="17" rx="2.2" {...common} />
            <Line x1="11" y1="17.5" x2="13" y2="17.5" {...common} />
          </>
        );
      case 'toko':
        return (
          <>
            <Path d="M4 9.5L5.5 5H18.5L20 9.5" {...common} />
            <Path d="M4 9.5C4 10.9 5.1 12 6.5 12C7.9 12 9 10.9 9 9.5C9 10.9 10.1 12 11.5 12C12.9 12 14 10.9 14 9.5C14 10.9 15.1 12 16.5 12C17.9 12 19 10.9 19 9.5" {...common} />
            <Path d="M5.5 12V19.5H18.5V12" {...common} />
          </>
        );
      case 'transfer':
        return (
          <>
            <Path d="M5 9H19M19 9L15.5 5.5" {...common} />
            <Path d="M19 15H5M5 15L8.5 18.5" {...common} />
          </>
        );
      case 'masuk':
      case 'piutang':
        return (
          <>
            <Line x1="12" y1="19" x2="12" y2="5.5" {...common} />
            <Path d="M7 14L12 19L17 14" {...common} />
          </>
        );
      case 'keluar':
      case 'utang':
        return (
          <>
            <Line x1="12" y1="5" x2="12" y2="18.5" {...common} />
            <Path d="M7 10L12 5L17 10" {...common} />
          </>
        );
      case 'mata_buka':
        return (
          <>
            <Path d="M3 12C5.2 7.8 8.4 6 12 6C15.6 6 18.8 7.8 21 12C18.8 16.2 15.6 18 12 18C8.4 18 5.2 16.2 3 12Z" {...common} />
            <Circle cx="12" cy="12" r="2.5" {...common} />
          </>
        );
      case 'mata_tutup':
        return (
          <>
            <Path d="M4 12C6 8.5 8.8 7 12 7C15.2 7 18 8.5 20 12" {...common} />
            <Line x1="4" y1="4.5" x2="20" y2="19.5" {...common} />
          </>
        );
      case 'cari':
        return (
          <>
            <Circle cx="10.5" cy="10.5" r="6" {...common} />
            <Line x1="15" y1="15" x2="19.5" y2="19.5" {...common} />
          </>
        );
      case 'filter':
        return <Path d="M4 6H20L14 12.8V18L10 19.5V12.8L4 6Z" {...common} />;
      case 'kalender':
        return (
          <>
            <Rect x="4" y="6" width="16" height="14" rx="2" {...common} />
            <Line x1="8" y1="4" x2="8" y2="7.5" {...common} />
            <Line x1="16" y1="4" x2="16" y2="7.5" {...common} />
            <Line x1="4" y1="10.5" x2="20" y2="10.5" {...common} />
          </>
        );
      case 'anggaran':
      case 'tabungan':
      case 'koin':
        return (
          <>
            <Circle cx="12" cy="12" r="7.5" {...common} />
            <Path d="M12 8.2V15.8M9.8 10.2C9.8 9.2 10.8 8.6 12 8.6C13.2 8.6 14.2 9.2 14.2 10.2C14.2 11.3 13 11.7 12 12C11 12.3 9.8 12.7 9.8 13.8C9.8 14.8 10.8 15.4 12 15.4C13.2 15.4 14.2 14.8 14.2 13.8" {...common} />
          </>
        );
      case 'kotak':
      case 'aset':
        return (
          <>
            <Path d="M12 4L19.5 8V16L12 20L4.5 16V8L12 4Z" {...common} />
            <Line x1="4.5" y1="8" x2="12" y2="12" {...common} />
            <Line x1="19.5" y1="8" x2="12" y2="12" {...common} />
            <Line x1="12" y1="12" x2="12" y2="20" {...common} />
          </>
        );
      case 'ekspor':
      case 'cadangan':
        return (
          <>
            <Path d="M12 4V14.5M8.5 8L12 4.5L15.5 8" {...common} />
            <Path d="M5 14.5V18.5C5 19.1 5.4 19.5 6 19.5H18C18.6 19.5 19 19.1 19 18.5V14.5" {...common} />
          </>
        );
      case 'kunci':
        return (
          <>
            <Rect x="5.5" y="10.5" width="13" height="9" rx="2" {...common} />
            <Path d="M8.5 10.5V8C8.5 6.1 10.1 4.5 12 4.5C13.9 4.5 15.5 6.1 15.5 8V10.5" {...common} />
          </>
        );
      case 'tema':
        return (
          <Path d="M15.5 5.2C14.6 4.7 13.5 4.5 12.4 4.5C8.3 4.5 5 7.8 5 11.9C5 16 8.3 19.3 12.4 19.3C15.9 19.3 18.8 16.9 19.6 13.6C16.2 14.5 13 11.4 14.1 7.8C14.4 6.8 14.9 6 15.5 5.2Z" {...common} />
        );
      case 'info':
        return (
          <>
            <Circle cx="12" cy="12" r="8" {...common} />
            <Line x1="12" y1="11" x2="12" y2="16" {...common} />
            <Circle cx="12" cy="8.2" r="0.8" fill={warna} />
          </>
        );
      case 'lonceng':
        return (
          <>
            <Path d="M6.5 15.5V10.5C6.5 7.5 8.9 5 12 5C15.1 5 17.5 7.5 17.5 10.5V15.5L19 17.5H5L6.5 15.5Z" {...common} />
            <Path d="M10.2 19C10.6 19.6 11.2 20 12 20C12.8 20 13.4 19.6 13.8 19" {...common} />
          </>
        );
      case 'kamera':
        return (
          <>
            <Path d="M4.5 8H7.5L9 5.5H15L16.5 8H19.5C20.1 8 20.5 8.4 20.5 9V18C20.5 18.6 20.1 19 19.5 19H4.5C3.9 19 3.5 18.6 3.5 18V9C3.5 8.4 3.9 8 4.5 8Z" {...common} />
            <Circle cx="12" cy="13.5" r="3" {...common} />
          </>
        );
      case 'centang':
        return <Path d="M5.5 12.5L9.8 16.8L18.5 7.5" {...common} />;
      case 'peringatan':
        return (
          <>
            <Path d="M12 4.5L20 18.5H4L12 4.5Z" {...common} />
            <Line x1="12" y1="10" x2="12" y2="14" {...common} />
            <Circle cx="12" cy="16.3" r="0.7" fill={warna} />
          </>
        );
      case 'hapus':
        return (
          <>
            <Path d="M5 7H19M9 7V5H15V7M7.5 7L8.2 19H15.8L16.5 7" {...common} />
          </>
        );
      case 'ubah':
        return (
          <>
            <Path d="M15.5 5.5L18.5 8.5L8.5 18.5H5.5V15.5L15.5 5.5Z" {...common} />
          </>
        );
      case 'tutup':
        return (
          <>
            <Line x1="6" y1="6" x2="18" y2="18" {...common} />
            <Line x1="18" y1="6" x2="6" y2="18" {...common} />
          </>
        );
      case 'kembali':
        return (
          <>
            <Line x1="19" y1="12" x2="5.5" y2="12" {...common} />
            <Path d="M10.5 7L5.5 12L10.5 17" {...common} />
          </>
        );
      case 'panah_kanan':
        return <Path d="M9.5 6.5L15 12L9.5 17.5" {...common} />;
      case 'keranjang':
      case 'makanan':
      case 'hadiah':
        return (
          <>
            <Path d="M5.5 9H18.5L17.2 19H6.8L5.5 9Z" {...common} />
            <Path d="M9 9V7C9 5.3 10.3 4 12 4C13.7 4 15 5.3 15 7V9" {...common} />
          </>
        );
      case 'transport':
        return (
          <>
            <Rect x="5" y="6" width="14" height="10" rx="2" {...common} />
            <Circle cx="8" cy="18" r="1.3" {...common} />
            <Circle cx="16" cy="18" r="1.3" {...common} />
          </>
        );
      case 'listrik':
      case 'operasional':
        return <Path d="M13 4L6.5 13H12L11 20L17.5 11H12L13 4Z" {...common} />;
      case 'buku':
      case 'catatan':
      case 'proyek':
        return (
          <>
            <Path d="M6 4.5H17C17.8 4.5 18.5 5.2 18.5 6V19.5H6C5.2 19.5 4.5 18.8 4.5 18V6C4.5 5.2 5.2 4.5 6 4.5Z" {...common} />
            <Line x1="8.5" y1="9" x2="15" y2="9" {...common} />
            <Line x1="8.5" y1="13" x2="13.5" y2="13" {...common} />
          </>
        );
      case 'kesehatan':
      case 'donasi':
      case 'hiburan':
        return (
          <Path
            d="M12 19.5C12 19.5 4.5 14.8 4.5 9.6C4.5 7.2 6.4 5.5 8.6 5.5C10.1 5.5 11.3 6.3 12 7.5C12.7 6.3 13.9 5.5 15.4 5.5C17.6 5.5 19.5 7.2 19.5 9.6C19.5 14.8 12 19.5 12 19.5Z"
            {...common}
          />
        );
      case 'orang':
        return (
          <>
            <Circle cx="12" cy="8.5" r="3" {...common} />
            <Path d="M5.5 19C6.2 15.8 8.8 14 12 14C15.2 14 17.8 15.8 18.5 19" {...common} />
          </>
        );
      default:
        return (
          <>
            <Path d="M5 10.5V5.5H10L18.5 14L13.5 19L5 10.5Z" {...common} />
            <Circle cx="8.5" cy="8.5" r="1" fill={warna} />
          </>
        );
    }
  };

  return (
    <Svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none">
      {renderJalur()}
    </Svg>
  );
};
