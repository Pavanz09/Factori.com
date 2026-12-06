import React, { useEffect, useState } from 'react';
import { type GestureResponderEvent, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { Text } from '../Text';
import { coinSliderStyles } from './styles';

export type CoinSliderProps = {
  maxCoins: number;
  value: number;
  onChange: (nextCoins: number) => void;
};

export function CoinSlider({ maxCoins, value, onChange }: CoinSliderProps) {
  const theme = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const ratio = maxCoins > 0 ? Math.min(1, Math.max(0, value / maxCoins)) : 0;
  const animatedRatio = useSharedValue(ratio);

  useEffect(() => {
    animatedRatio.value = withSpring(ratio, { damping: 18, stiffness: 180 });
  }, [animatedRatio, ratio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackWidth * animatedRatio.value,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    left: trackWidth * animatedRatio.value,
  }));

  const updateFromTouch = (event: GestureResponderEvent) => {
    if (trackWidth <= 0 || maxCoins <= 0) {
      return;
    }
    const x = Math.max(0, Math.min(trackWidth, event.nativeEvent.locationX));
    const raw = Math.round((x / trackWidth) * maxCoins);
    const snapped = Math.round(raw / 10) * 10;
    onChange(Math.min(maxCoins, Math.max(0, snapped)));
  };

  const presets = [
    { label: '0', amount: 0 },
    { label: '50%', amount: Math.floor((maxCoins * 0.5) / 10) * 10 },
    { label: 'Max', amount: maxCoins },
  ];

  return (
    <View style={coinSliderStyles.container}>
      <View style={coinSliderStyles.headerRow}>
        <Text variant="bodyBold">Redeem Drop Coins</Text>
        <Text variant="caption" color="gold">
          {value} / {maxCoins} coins (−{formatINR(value)})
        </Text>
      </View>

      <View
        style={coinSliderStyles.trackHitArea}
        onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={e => {
          triggerHaptic('light');
          updateFromTouch(e);
        }}
        onResponderMove={updateFromTouch}
        accessibilityRole="adjustable"
        accessibilityLabel={`Coins to redeem: ${value} of ${maxCoins}`}
      >
        <View
          style={[
            coinSliderStyles.trackOuter,
            { backgroundColor: theme.colors.surfaceElevated },
          ]}
        >
          <Animated.View
            style={[
              coinSliderStyles.trackFill,
              { backgroundColor: theme.colors.gold },
              fillStyle,
            ]}
          />
        </View>
        <Animated.View
          pointerEvents="none"
          style={[
            coinSliderStyles.thumb,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.gold,
            },
            thumbStyle,
          ]}
        />
      </View>

      <View style={coinSliderStyles.presetsRow}>
        {presets.map(preset => {
          const active = value === preset.amount;
          return (
            <Pressable
              key={preset.label}
              disabled={maxCoins === 0}
              onPress={() => {
                triggerHaptic('light');
                onChange(preset.amount);
              }}
              style={[
                coinSliderStyles.presetChip,
                {
                  backgroundColor: active
                    ? theme.colors.goldSurface
                    : theme.colors.surfaceElevated,
                  borderColor: active ? theme.colors.gold : theme.colors.border,
                },
              ]}
            >
              <Text variant="caption" color={active ? 'gold' : 'secondary'}>
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
