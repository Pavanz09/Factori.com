import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Text } from '../Text';
import { toastStyles } from './styles';

export type ToastTone = 'info' | 'success' | 'reward';

export type ToastPayload = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastListener = (payload: ToastPayload | null) => void;
const listeners = new Set<ToastListener>();
let toastSeq = 0;

export function showToast(message: string, tone: ToastTone = 'info'): void {
  toastSeq += 1;
  const payload: ToastPayload = { id: toastSeq, message, tone };
  listeners.forEach(listener => listener(payload));
}

export function ToastHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastPayload | null>(null);

  useEffect(() => {
    const listener: ToastListener = payload => {
      setToast(payload);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = setTimeout(() => {
      setToast(null);
    }, 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) {
    return null;
  }

  const bgMap: Record<ToastTone, string> = {
    info: theme.colors.surface,
    success: theme.colors.successSurface,
    reward: theme.colors.goldSurface,
  };

  const borderMap: Record<ToastTone, string> = {
    info: theme.colors.border,
    success: theme.colors.success,
    reward: theme.colors.gold,
  };

  return (
    <View
      pointerEvents="box-none"
      style={[toastStyles.wrapper, { top: insets.top + theme.spacing.sm }]}
    >
      <Animated.View entering={FadeInUp.duration(220)} exiting={FadeOutUp.duration(180)}>
        <Pressable
          onPress={() => setToast(null)}
          accessibilityRole="alert"
          style={[
            toastStyles.banner,
            {
              backgroundColor: bgMap[toast.tone],
              borderColor: borderMap[toast.tone],
              shadowColor: theme.colors.textPrimary,
            },
          ]}
        >
          <Text variant="bodyBold" numberOfLines={2}>
            {toast.message}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
