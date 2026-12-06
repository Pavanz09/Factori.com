import React, { useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { skeletonStyles } from './styles';

export type SkeletonProps = {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = '100%',
  height,
  borderRadius,
  style,
}: SkeletonProps) {
  const theme = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 650 }),
        withTiming(0.45, { duration: 650 }),
      ),
      -1,
      false,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading placeholder"
      style={[
        {
          width,
          height,
          borderRadius: borderRadius ?? theme.radius.md,
          backgroundColor: theme.colors.surfaceElevated,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function ProductGridSkeleton() {
  const theme = useTheme();

  return (
    <View style={skeletonStyles.grid}>
      {[0, 1, 2, 3, 4, 5].map(idx => (
        <View
          key={idx}
          style={[
            skeletonStyles.card,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Skeleton height={160} borderRadius={theme.radius.md} />
          <Skeleton height={14} width="75%" />
          <Skeleton height={12} width="50%" />
          <Skeleton height={18} width="45%" />
        </View>
      ))}
    </View>
  );
}
