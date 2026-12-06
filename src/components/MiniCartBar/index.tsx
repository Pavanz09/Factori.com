import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { QUEST_IDS } from '../../data/quests';
import {
  selectNextLockedNudge,
  selectPaidItemCount,
  selectPaidSubtotal,
  selectQuestProgressById,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { Text } from '../Text';
import { miniCartBarStyles } from './styles';

export type MiniCartBarProps = {
  onPressCart: () => void;
};

export function MiniCartBar({ onPressCart }: MiniCartBarProps) {
  const theme = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const paidCount = useAppStore(selectPaidItemCount);
  const paidSubtotal = useAppStore(selectPaidSubtotal);
  const nudge = useAppStore(selectNextLockedNudge);
  const buy5 = useAppStore(
    selectQuestProgressById(QUEST_IDS.CLOTHING_BUY_5_GET_FREE),
  );

  const ratio = buy5
    ? Math.min(1, buy5.current / buy5.target)
    : 0;
  const animatedProgress = useSharedValue(ratio);

  useEffect(() => {
    animatedProgress.value = withSpring(ratio, {
      damping: 16,
      stiffness: 150,
    });
  }, [animatedProgress, ratio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackWidth * animatedProgress.value,
  }));

  if (paidCount === 0) {
    return null;
  }

  let nudgeText = 'All current cart rewards unlocked!';
  if (nudge) {
    nudgeText =
      nudge.type === 'BUY_N_GET_FREE'
        ? `Add ${nudge.remaining} more ${
            nudge.remaining === 1 ? 'item' : 'items'
          } for a free Signed T-Shirt`
        : `Add ${formatINR(nudge.remaining)} more for ${nudge.rewardTitle}`;
  }

  return (
    <View style={miniCartBarStyles.wrapper} pointerEvents="box-none">
      <Pressable
        onPress={() => {
          triggerHaptic('light');
          onPressCart();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Open cart: ${paidCount} items, ${formatINR(paidSubtotal)}`}
        style={({ pressed }) => [
          miniCartBarStyles.bar,
          {
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
            shadowColor: theme.colors.textPrimary,
          },
          pressed && miniCartBarStyles.pressed,
        ]}
      >
        <View style={miniCartBarStyles.topRow}>
          <Text variant="bodyBold" color="inverse">
            {paidCount} {paidCount === 1 ? 'item' : 'items'} •{' '}
            {formatINR(paidSubtotal)}
          </Text>
          <Text variant="caption" color="inverse">
            View Cart →
          </Text>
        </View>

        <Text variant="caption" color="inverse" numberOfLines={1}>
          {nudgeText}
        </Text>

        <View
          onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
          style={[
            miniCartBarStyles.track,
            { backgroundColor: theme.colors.inverseTrack },
          ]}
        >
          <Animated.View
            style={[
              miniCartBarStyles.fill,
              { backgroundColor: theme.colors.gold },
              fillStyle,
            ]}
          />
        </View>
      </Pressable>
    </View>
  );
}
