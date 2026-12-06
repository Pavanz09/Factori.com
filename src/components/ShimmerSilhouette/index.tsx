import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Text } from '../Text';
import { shimmerStyles } from './styles';

export type ShimmerSilhouetteProps = {
  label: string;
};

export function ShimmerSilhouette({ label }: ShimmerSilhouetteProps) {
  const theme = useTheme();
  const sweepX = useSharedValue(-80);

  useEffect(() => {
    sweepX.value = withRepeat(withTiming(320, { duration: 1500 }), -1, false);
  }, [sweepX]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sweepX.value }],
  }));

  return (
    <View
      style={[
        shimmerStyles.box,
        {
          backgroundColor: theme.colors.surfaceElevated,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View
        style={[
          shimmerStyles.silhouetteCircle,
          { backgroundColor: theme.colors.border },
        ]}
      >
        <Text variant="caption" color="muted">
          🔒
        </Text>
      </View>
      <Text
        variant="caption"
        color="muted"
        numberOfLines={2}
        style={shimmerStyles.labelText}
      >
        {label}
      </Text>
      <Animated.View
        pointerEvents="none"
        style={[
          shimmerStyles.shimmerBand,
          { backgroundColor: theme.colors.surface },
          sweepStyle,
        ]}
      />
    </View>
  );
}
