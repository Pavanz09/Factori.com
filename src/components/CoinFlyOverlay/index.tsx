import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Text } from '../Text';
import { coinFlyStyles } from './styles';

type CoinParticleProps = {
  triggerKey: number;
  index: number;
};

function CoinParticle({ triggerKey, index }: CoinParticleProps) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.6);

  useEffect(() => {
    if (triggerKey <= 0) {
      return;
    }
    const delay = index * 70;
    const spreadX = (index - 2) * -22;

    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 110 }),
        withDelay(360, withTiming(0, { duration: 180 })),
      ),
    );
    translateX.value = withDelay(
      delay,
      withSequence(
        withTiming(spreadX, { duration: 240 }),
        withTiming(0, { duration: 360 }),
      ),
    );
    translateY.value = withDelay(
      delay,
      withTiming(-235, { duration: 600 }),
    );
    scale.value = withDelay(
      delay,
      withSequence(
        withTiming(1.15, { duration: 220 }),
        withTiming(0.55, { duration: 380 }),
      ),
    );
  }, [index, opacity, scale, translateX, translateY, triggerKey]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[coinFlyStyles.coin, animStyle]}>
      <Text style={coinFlyStyles.coinGlyph}>🪙</Text>
    </Animated.View>
  );
}

export type CoinFlyOverlayProps = {
  triggerKey: number;
};

export function CoinFlyOverlay({ triggerKey }: CoinFlyOverlayProps) {
  if (triggerKey <= 0) {
    return null;
  }

  return (
    <View style={coinFlyStyles.overlay} pointerEvents="none">
      {[0, 1, 2, 3, 4].map(idx => (
        <CoinParticle key={idx} triggerKey={triggerKey} index={idx} />
      ))}
    </View>
  );
}
