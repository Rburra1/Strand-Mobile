/**
 * Strand mobile design tokens.
 *
 * Mirrors the web app's editorial dark palette. Tailwind isn't available in
 * React Native, so we use plain JS constants and StyleSheet objects. Colors,
 * font families, and spacing scale stay identical to the web version so the
 * brand reads the same on both surfaces.
 */

export const colors = {
  ink: {
    950: '#0e0d0b',
    900: '#141311',
    850: '#1a1916',
    800: '#1f1d1a',
    700: '#2a2723',
    600: '#3a3631',
    500: '#5a544c',
    400: '#807a72',
    300: '#a39d93',
    200: '#c8c2b6',
    100: '#e8e2d4',
    50: '#f4ede0',
  },
  clay: {
    DEFAULT: '#cc785c',
    dim: '#a35e47',
    deep: '#6b3e2e',
    glow: '#f0a987',
  },
} as const;

export const fonts = {
  serif: 'InstrumentSerif',
  serifItalic: 'InstrumentSerifItalic',
  sans: 'Geist',
  mono: 'JetBrainsMono',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;

export const text = {
  // Body text
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.ink[100] },
  bodySmall: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.ink[200] },

  // Headings
  serifH1: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, color: colors.ink[50] },
  serifH2: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: colors.ink[50] },
  serifItalic: { fontFamily: fonts.serifItalic, fontSize: 22, lineHeight: 28, color: colors.clay.DEFAULT },

  // Metadata
  metaLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.ink[400],
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
  meta: { fontFamily: fonts.mono, fontSize: 10, color: colors.ink[500] },

  // Buttons
  buttonLabel: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600' as const, color: colors.ink[950] },
};
