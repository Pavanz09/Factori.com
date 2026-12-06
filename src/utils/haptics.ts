import { Platform, Vibration } from 'react-native';

export type HapticStyle = 'light' | 'medium' | 'success' | 'warning';

const DURATION_BY_STYLE: Record<HapticStyle, number> = {
  light: 12,
  medium: 24,
  success: 40,
  warning: 55,
};

/**
 * Provides lightweight cross-platform haptic feedback using built-in
 * Vibration until react-native-haptic-feedback is introduced in UI polish.
 */
export function triggerHaptic(style: HapticStyle = 'light'): void {
  const duration = DURATION_BY_STYLE[style];
  const pattern = Platform.select({
    ios: style === 'success' ? [0, 18, 40, 28] : duration,
    android: style === 'success' ? [0, 20, 45, 35] : duration,
    default: duration,
  });

  try {
    if (Array.isArray(pattern)) {
      Vibration.vibrate(pattern);
    } else {
      Vibration.vibrate(pattern);
    }
  } catch {
    // Ignore vibration failures in headless/test environments.
  }
}
