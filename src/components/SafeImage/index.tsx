import React, { useState } from 'react';
import {
  Image,
  type ImageProps,
  type ImageStyle,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { ImageAssetSource } from '../../types';
import { Text } from '../Text';

export type SafeImageProps = {
  uri?: ImageAssetSource;
  fallbackText?: string;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  resizeMode?: ImageProps['resizeMode'];
  accessibilityLabel?: string;
};

export function SafeImage({
  uri,
  fallbackText = 'F',
  style,
  containerStyle,
  resizeMode = 'cover',
  accessibilityLabel,
}: SafeImageProps) {
  const theme = useTheme();
  const [hasError, setHasError] = useState(false);
  const opacity = useSharedValue(0);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!uri || hasError) {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        style={[
          safeImageStyles.fallback,
          { backgroundColor: theme.colors.surfaceElevated },
          style,
          containerStyle,
        ]}
      >
        <Text variant="h2" color="muted">
          {fallbackText.slice(0, 2).toUpperCase()}
        </Text>
      </View>
    );
  }

  const imageSource = typeof uri === 'number' ? uri : { uri };

  return (
    <Animated.View style={[safeImageStyles.wrapper, style, containerStyle, fadeStyle]}>
      <Image
        source={imageSource}
        accessibilityLabel={accessibilityLabel}
        style={safeImageStyles.full}
        resizeMode={resizeMode}
        onLoad={() => {
          opacity.value = withTiming(1, { duration: 200 });
        }}
        onError={() => setHasError(true)}
      />
    </Animated.View>
  );
}

const safeImageStyles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  full: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
