/** Design tokens for Tiny Trails. Every screen and component reads from here, never from raw values. */

export const colors = {
  primary: '#FF9F43',
  primaryPressed: '#F0892A',
  primaryLight: '#FFE0B2',
  peach: '#FFF1E3',
  yellow: '#FFD166',
  sky: '#65C7F7',
  mint: '#73D6B0',
  pink: '#FF8FAB',
  lavender: '#B9A5F5',
  background: '#FFFBF5',
  surface: '#FFFFFF',
  text: '#34313A',
  textSecondary: '#77717A',
  border: '#EADFD2',
  error: '#C93B3B',
  errorBackground: '#FDECEC',
  success: '#2E9E6F',
  ink: '#2B2D42',
  white: '#FFFFFF',
  overlay: 'rgba(52, 49, 58, 0.45)',
} as const;

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { sm: 12, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const shadows = {
  card: {
    shadowColor: '#7A5A2B',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  button: {
    shadowColor: '#B96A12',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
} as const;

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 42 },
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 36 },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 30 },
  body: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 28 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28 },
  button: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 26 },
  caption: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
} as const;

export type TextVariant = keyof typeof typography;

/** Minimum touch target. Child-facing screens use 88; parent screens use 48. */
export const touch = { parent: 52, child: 88 } as const;
