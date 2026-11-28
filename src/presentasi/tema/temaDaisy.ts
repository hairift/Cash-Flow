import { TemaAplikasi } from '../../domain/entitas/TipeUmum';

/**
 * Sistem token warna semantik bergaya DaisyUI yang disesuaikan dengan identitas Nusantara Ledger Editorial.
 * Tema terang sengaja memakai kertas hangat (#F7F5EF) bukan putih murni agar nyaman dipandang lama.
 */
export interface TokenTemaDaisy {
  nama: TemaAplikasi;
  base100: string;
  base200: string;
  base300: string;
  baseContent: string;
  baseContentMuted: string;
  primary: string;
  primaryContent: string;
  secondary: string;
  secondaryContent: string;
  accent: string;
  accentContent: string;
  neutral: string;
  neutralContent: string;
  info: string;
  infoSoft: string;
  infoContent: string;
  success: string;
  successSoft: string;
  successContent: string;
  warning: string;
  warningSoft: string;
  warningContent: string;
  error: string;
  errorSoft: string;
  errorContent: string;
  bayanganKartu: string;
}

export const TEMA_TERANG_DAISY: TokenTemaDaisy = {
  nama: 'terang',
  base100: '#F7F5EF',
  base200: '#EEEAE0',
  base300: '#DCD4C3',
  baseContent: '#16211E',
  baseContentMuted: '#4D5B56',
  primary: '#145340',
  primaryContent: '#F7F5EF',
  secondary: '#2C4C54',
  secondaryContent: '#F7F5EF',
  accent: '#A84414',
  accentContent: '#F7F5EF',
  neutral: '#1F2D28',
  neutralContent: '#F7F5EF',
  info: '#1F5E87',
  infoSoft: '#E3EFF6',
  infoContent: '#14405D',
  success: '#156E4B',
  successSoft: '#E3F1EA',
  successContent: '#0F4C34',
  warning: '#9A5B13',
  warningSoft: '#F7ECD9',
  warningContent: '#6B3D08',
  error: '#B32E2E',
  errorSoft: '#F8E5E5',
  errorContent: '#7D1B1B',
  bayanganKartu: 'rgba(22, 33, 30, 0.06)',
};

export const TEMA_GELAP_DAISY: TokenTemaDaisy = {
  nama: 'gelap',
  base100: '#111816',
  base200: '#192320',
  base300: '#2A3934',
  baseContent: '#F1EFE8',
  baseContentMuted: '#A7B3AE',
  primary: '#4DB38C',
  primaryContent: '#0B1A14',
  secondary: '#6BA3B0',
  secondaryContent: '#0D191C',
  accent: '#E68A57',
  accentContent: '#1A1008',
  neutral: '#2B3B35',
  neutralContent: '#F1EFE8',
  info: '#63AEE0',
  infoSoft: '#152A38',
  infoContent: '#B4DCF5',
  success: '#50C493',
  successSoft: '#163327',
  successContent: '#AEEAD0',
  warning: '#E6A84C',
  warningSoft: '#332512',
  warningContent: '#F5D69B',
  error: '#EC6B6B',
  errorSoft: '#351919',
  errorContent: '#F8B6B6',
  bayanganKartu: 'rgba(0, 0, 0, 0.28)',
};

export const SKALA_RADIUS = {
  kotak: 16,
  tombol: 12,
  input: 12,
  lencana: 8,
  kartuKecil: 12,
} as const;

export const SKALA_SPASI = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const FONT_UI = {
  reguler: 'PlusJakartaSans_400Regular',
  sedang: 'PlusJakartaSans_500Medium',
  semiTebal: 'PlusJakartaSans_600SemiBold',
  tebal: 'PlusJakartaSans_700Bold',
  monoSedang: 'IBMPlexMono_500Medium',
  monoTebal: 'IBMPlexMono_600SemiBold',
} as const;
