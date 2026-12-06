import React from 'react';
import {
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import { type TypographyVariant, useTheme } from '../../theme';

export type TextColorRole =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'brand'
  | 'accent'
  | 'gold'
  | 'inverse'
  | 'success'
  | 'error';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: TextColorRole;
  align?: TextStyle['textAlign'];
};

export function Text({
  variant = 'body',
  color = 'primary',
  align,
  style,
  children,
  ...rest
}: TextProps) {
  const theme = useTheme();

  const colorMap: Record<TextColorRole, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    brand: theme.colors.primary,
    accent: theme.colors.secondary,
    gold: theme.colors.goldText,
    inverse: theme.colors.primaryText,
    success: theme.colors.success,
    error: theme.colors.error,
  };

  return (
    <RNText
      {...rest}
      style={[
        theme.typography[variant],
        { color: colorMap[color] },
        align ? { textAlign: align } : undefined,
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
