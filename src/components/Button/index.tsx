import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { triggerHaptic, type HapticStyle } from '../../utils/haptics';
import { Text, type TextColorRole } from '../Text';
import { buttonStyles } from './styles';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  compact?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  haptic?: HapticStyle;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  compact = false,
  fullWidth = false,
  disabled = false,
  loading = false,
  haptic = 'light',
  accessibilityLabel,
  style,
}: ButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;

  const containerStyleMap: Record<ButtonVariant, ViewStyle> = {
    primary: { backgroundColor: theme.colors.primary },
    secondary: { backgroundColor: theme.colors.secondary },
    gold: { backgroundColor: theme.colors.gold },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    ghost: { backgroundColor: 'transparent' },
  };

  const labelColorMap: Record<ButtonVariant, TextColorRole> = {
    primary: 'inverse',
    secondary: 'inverse',
    gold: 'inverse',
    outline: 'primary',
    ghost: 'brand',
  };

  const handlePress = () => {
    if (isDisabled) {
      return;
    }
    triggerHaptic(haptic);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        buttonStyles.base,
        compact && buttonStyles.compact,
        fullWidth && buttonStyles.fullWidth,
        containerStyleMap[variant],
        pressed && !isDisabled && buttonStyles.pressed,
        isDisabled && buttonStyles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === 'outline' || variant === 'ghost'
              ? theme.colors.primary
              : theme.colors.white
          }
        />
      ) : (
        <Text
          variant={compact ? 'caption' : 'bodyBold'}
          color={labelColorMap[variant]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
