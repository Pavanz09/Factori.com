import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import { Button } from '../Button';
import { stateStyles } from '../EmptyState/styles';
import { Text } from '../Text';

export type ErrorStateProps = {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = 'Something went wrong',
  description,
  retryLabel = 'Try Again',
  onRetry,
}: ErrorStateProps) {
  const theme = useTheme();

  return (
    <View style={stateStyles.container} accessibilityRole="alert">
      <View
        style={[
          stateStyles.iconBadge,
          { backgroundColor: theme.colors.errorSurface },
        ]}
      >
        <Text variant="h1" color="error">
          !
        </Text>
      </View>
      <Text variant="h2" align="center">
        {title}
      </Text>
      <Text variant="body" color="secondary" align="center">
        {description}
      </Text>
      {onRetry ? (
        <View style={stateStyles.actionWrap}>
          <Button label={retryLabel} variant="outline" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}
