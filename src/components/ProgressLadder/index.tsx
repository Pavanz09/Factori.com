import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import type { Quest, QuestProgress } from '../../types';
import { formatINR } from '../../utils/format';
import { Text } from '../Text';
import { progressLadderStyles } from './styles';

export type ProgressLadderProps = {
  quests: Quest[];
  progress: QuestProgress[];
  paidSubtotal: number;
  userLevel: number;
};

const TIER_LABELS: Record<string, string> = {
  SHIPPING: 'Ship',
  SCRATCH: 'Scratch',
  TICKET: 'Movie',
  COUPON: 'Grand',
};

export function ProgressLadder({
  quests,
  progress,
  paidSubtotal,
  userLevel,
}: ProgressLadderProps) {
  const theme = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const progressMap = new Map(progress.map(p => [p.questId, p]));

  const spendQuests = quests.filter(q => q.type === 'SPEND_MILESTONE');
  const maxTarget =
    spendQuests.reduce((max, q) => {
      const target = progressMap.get(q.id)?.target ?? q.rule.amount ?? 0;
      return Math.max(max, target);
    }, 0) || 15000;

  const targetRatio = Math.min(1, Math.max(0, paidSubtotal / maxTarget));
  const animatedFill = useSharedValue(targetRatio);

  useEffect(() => {
    animatedFill.value = withSpring(targetRatio, {
      damping: 16,
      stiffness: 140,
    });
  }, [animatedFill, targetRatio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: trackWidth * animatedFill.value,
  }));

  const unlockedCount = spendQuests.filter(
    q => progressMap.get(q.id)?.unlocked,
  ).length;

  return (
    <View
      style={[
        progressLadderStyles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
      accessibilityLabel={`Spend ladder: ${unlockedCount} of ${spendQuests.length} milestones unlocked`}
    >
      <View style={progressLadderStyles.headerRow}>
        <View>
          <Text variant="h2">Reward Ladder</Text>
          <Text variant="caption" color="secondary">
            {unlockedCount}/{spendQuests.length} spend tiers unlocked
          </Text>
        </View>
        {userLevel >= 2 ? (
          <View
            style={[
              progressLadderStyles.levelBadge,
              { backgroundColor: theme.colors.goldSurface },
            ]}
          >
            <Text variant="micro" color="gold">
              LVL {userLevel} BOOST ACTIVE
            </Text>
          </View>
        ) : (
          <View
            style={[
              progressLadderStyles.levelBadge,
              { backgroundColor: theme.colors.primarySurface },
            ]}
          >
            <Text variant="micro" color="brand">
              LVL {userLevel}
            </Text>
          </View>
        )}
      </View>

      <View
        onLayout={e => setTrackWidth(e.nativeEvent.layout.width)}
        style={[
          progressLadderStyles.trackOuter,
          { backgroundColor: theme.colors.surfaceElevated },
        ]}
      >
        <Animated.View
          style={[
            progressLadderStyles.trackFill,
            { backgroundColor: theme.colors.primary },
            fillStyle,
          ]}
        />
      </View>

      <View style={progressLadderStyles.tiersRow}>
        {spendQuests.map(q => {
          const prog = progressMap.get(q.id);
          const unlocked = prog?.unlocked ?? false;
          const target = prog?.target ?? q.rule.amount ?? 0;

          return (
            <View key={q.id} style={progressLadderStyles.tierItem}>
              <View
                style={[
                  progressLadderStyles.tierDot,
                  {
                    backgroundColor: unlocked
                      ? theme.colors.gold
                      : theme.colors.surface,
                    borderColor: unlocked
                      ? theme.colors.gold
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  variant="micro"
                  color={unlocked ? 'inverse' : 'secondary'}
                >
                  {unlocked ? '✓' : '•'}
                </Text>
              </View>
              <Text
                variant="micro"
                color={unlocked ? 'gold' : 'secondary'}
                numberOfLines={1}
              >
                {TIER_LABELS[q.reward.kind] ?? q.reward.kind}
              </Text>
              <Text variant="caption" color={unlocked ? 'primary' : 'muted'}>
                {formatINR(target)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
