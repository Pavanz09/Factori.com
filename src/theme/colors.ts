export type ThemeColors = {
  // Brand colors (2 brand colors + gold reward accent)
  primary: string;
  primarySurface: string;
  primaryText: string;
  secondary: string;
  secondarySurface: string;
  gold: string;
  goldSurface: string;
  goldText: string;

  // Semantic & surface colors
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  successSurface: string;
  warning: string;
  error: string;
  errorSurface: string;
  overlay: string;
  white: string;
  qrInk: string;
  inverseTrack: string;
};

export const lightColors: ThemeColors = {
  // 4-color aesthetic palette:
  // 1) Warm Alabaster Canvas (#F7F5F2)
  // 2) Pure Card Surface (#FFFFFF) + soft stone hairline (#E6E1D9)
  // 3) Obsidian Charcoal Ink (#18181B)
  // 4) Warm Champagne Bronze (#B6722E / #F6EDE2)
  primary: '#18181B',
  primarySurface: '#EFECE6',
  primaryText: '#FFFFFF',
  secondary: '#B6722E',
  secondarySurface: '#F6EDE2',
  gold: '#B6722E',
  goldSurface: '#F6EDE2',
  goldText: '#7A4918',

  background: '#F7F5F2',
  surface: '#FFFFFF',
  surfaceElevated: '#EFECE6',
  textPrimary: '#18181B',
  textSecondary: '#6C6862',
  textMuted: '#9B9790',
  border: '#E6E1D9',
  success: '#B6722E',
  successSurface: '#F6EDE2',
  warning: '#B6722E',
  error: '#18181B',
  errorSurface: '#EFECE6',
  overlay: 'rgba(24, 24, 27, 0.56)',
  white: '#FFFFFF',
  qrInk: '#18181B',
  inverseTrack: 'rgba(255, 255, 255, 0.28)',
};

export const darkColors: ThemeColors = {
  primary: '#F4F4F5',
  primarySurface: '#23242B',
  primaryText: '#18181B',
  secondary: '#DDA15E',
  secondarySurface: '#2B2117',
  gold: '#DDA15E',
  goldSurface: '#2B2117',
  goldText: '#F5D0A9',

  background: '#0D0E10',
  surface: '#17181C',
  surfaceElevated: '#23242B',
  textPrimary: '#F4F4F5',
  textSecondary: '#A8A49E',
  textMuted: '#78756E',
  border: '#2A2B33',
  success: '#DDA15E',
  successSurface: '#2B2117',
  warning: '#DDA15E',
  error: '#F4F4F5',
  errorSurface: '#23242B',
  overlay: 'rgba(0, 0, 0, 0.72)',
  white: '#FFFFFF',
  qrInk: '#18181B',
  inverseTrack: 'rgba(255, 255, 255, 0.28)',
};
