import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { darkColors, lightColors, type ThemeColors } from './colors';
import { radius, spacing, typography } from './tokens';

export type AppTheme = {
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  isDark: boolean;
};

export function useTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const themePreference = useAppStore(state => state.user.themePreference);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemScheme === 'dark');

  return {
    colors: isDark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    isDark,
  };
}
