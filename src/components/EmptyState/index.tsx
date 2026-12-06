import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import { Button } from '../Button';
import { Text } from '../Text';
import { stateStyles } from './styles';

export type EmptyStateProps = {
  iconText?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  iconText = '🛍️',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={stateStyles.container} accessibilityRole="summary">
      <View
        style={[
          stateStyles.iconBadge,
          { backgroundColor: theme.colors.primarySurface },
        ]}
      >
        <Text variant="h1">{iconText}</Text>
      </View>
      <Text variant="h2" align="center">
        {title}
      </Text>
      <Text variant="body" color="secondary" align="center">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={stateStyles.actionWrap}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
