import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CountdownTimer, Text } from '../../components';
import { SPIN_WHEEL_SEGMENTS } from '../../data/spinWheel';
import type { RootStackParamList } from '../../navigation/types';
import {
  getAvailableWheelSpins,
  type SpinWheelOutcome,
} from '../../store/rewardsSlice';
import {
  selectLastFreeSpinDate,
  selectWheelSpinsRemaining,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { getNextLocalMidnight, getShiftedLocalDateKey } from '../../utils/time';
import { miniGameStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'MiniGame'>;

const SPIN_DURATION_MS = 3200;
const TICK_DELAYS_MS = [
  70, 145, 225, 315, 415, 530, 665, 820, 1000, 1210, 1460, 1750, 2100, 2520,
  2980,
];

export default function MiniGameScreen({ navigation }: Props) {
  const theme = useTheme();
  const bonusSpins = useAppStore(selectWheelSpinsRemaining);
  const lastFreeSpinDate = useAppStore(selectLastFreeSpinDate);
  const debugDayOffset = useAppStore(state => state.user.debugDayOffset);
  const spinRewardWheel = useAppStore(state => state.spinRewardWheel);

  const todayKey = getShiftedLocalDateKey(debugDayOffset);
  const hasFreeDailySpin = lastFreeSpinDate !== todayKey;
  const totalSpins = getAvailableWheelSpins(
    {
      vault: [],
      badges: [],
      scratchPlaysRemaining: 0,
      wheelSpinsRemaining: bonusSpins,
      lastFreeSpinDate,
      pendingRevealRewardId: null,
      pendingRevealRewardIds: [],
    },
    todayKey,
  );

  const [isSpinning, setIsSpinning] = useState(false);
  const [resultOutcome, setResultOutcome] = useState<SpinWheelOutcome | null>(
    null,
  );
  const rotationDeg = useSharedValue(0);
  const baseRotationRef = useRef(0);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(t => clearTimeout(t));
    };
  }, []);

  const wheelAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotationDeg.value}deg` }],
  }));

  const segmentAngle = 360 / SPIN_WHEEL_SEGMENTS.length;

  const colorForRole = (
    role: 'primary' | 'secondary' | 'gold' | 'success',
  ): string => {
    switch (role) {
      case 'primary':
        return theme.colors.primarySurface;
      case 'secondary':
        return theme.colors.secondarySurface;
      case 'gold':
        return theme.colors.goldSurface;
      case 'success':
        return theme.colors.successSurface;
    }
  };

  const handleSpin = () => {
    if (isSpinning || totalSpins <= 0) {
      return;
    }

    const outcome = spinRewardWheel(todayKey);
    if (!outcome) {
      return;
    }

    setIsSpinning(true);
    setResultOutcome(null);

    const targetOffset = (360 - outcome.segmentIndex * segmentAngle) % 360;
    const nextAngle =
      baseRotationRef.current +
      (360 - (baseRotationRef.current % 360)) +
      5 * 360 +
      targetOffset;
    baseRotationRef.current = nextAngle;

    rotationDeg.value = withTiming(nextAngle, {
      duration: SPIN_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });

    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];

    TICK_DELAYS_MS.forEach(delay => {
      const t = setTimeout(() => triggerHaptic('light'), delay);
      timersRef.current.push(t);
    });

    const finishTimer = setTimeout(() => {
      triggerHaptic('success');
      setIsSpinning(false);
      setResultOutcome(outcome);
    }, SPIN_DURATION_MS + 80);
    timersRef.current.push(finishTimer);
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        miniGameStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView
        contentContainerStyle={miniGameStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            miniGameStyles.headerCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={miniGameStyles.rowBetween}>
            <Text variant="h1">Prize Spin Wheel</Text>
            <Text variant="bodyBold" color="gold">
              {totalSpins} {totalSpins === 1 ? 'spin' : 'spins'} left
            </Text>
          </View>
          <View style={miniGameStyles.rowBetween}>
            <Text variant="caption" color="secondary">
              {hasFreeDailySpin
                ? '1 free daily spin ready • '
                : 'Daily free spin used • '}
              {bonusSpins} quest bonus {bonusSpins === 1 ? 'spin' : 'spins'}
            </Text>
            {!hasFreeDailySpin ? (
              <CountdownTimer
                targetTimestamp={getNextLocalMidnight()}
                prefix="Next in "
                color="brand"
              />
            ) : null}
          </View>
        </View>

        <View style={miniGameStyles.wheelStage}>
          <View style={miniGameStyles.pointerWrap}>
            <Text color="accent" style={miniGameStyles.pointerText}>
              ▼
            </Text>
          </View>

          <Animated.View
            style={[
              miniGameStyles.wheelCircle,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.gold,
              },
              wheelAnimStyle,
            ]}
          >
            {SPIN_WHEEL_SEGMENTS.map((segment, index) => (
              <View
                key={segment.id}
                style={[
                  miniGameStyles.segmentSpoke,
                  { transform: [{ rotate: `${index * segmentAngle}deg` }] },
                ]}
              >
                <View
                  style={[
                    miniGameStyles.segmentBadge,
                    {
                      backgroundColor: colorForRole(segment.colorRole),
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text variant="micro" numberOfLines={1}>
                    {segment.shortLabel}
                  </Text>
                </View>
              </View>
            ))}

            <View
              style={[
                miniGameStyles.centerHub,
                {
                  backgroundColor: theme.colors.primary,
                  borderColor: theme.colors.gold,
                },
              ]}
            >
              <Text variant="caption" color="inverse">
                SPIN
              </Text>
            </View>
          </Animated.View>
        </View>

        <View style={miniGameStyles.legendGrid}>
          {SPIN_WHEEL_SEGMENTS.map(seg => (
            <View
              key={seg.id}
              style={[
                miniGameStyles.legendChip,
                {
                  backgroundColor: colorForRole(seg.colorRole),
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text variant="caption">{seg.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Button
        label={
          isSpinning
            ? 'Spinning...'
            : totalSpins > 0
              ? 'Spin the Wheel'
              : 'No Spins Left • Shop Drops'
        }
        variant={totalSpins > 0 ? 'gold' : 'outline'}
        loading={isSpinning}
        onPress={() => {
          if (totalSpins > 0) {
            handleSpin();
          } else {
            navigation.navigate('MainTabs', { screen: 'BrowseTab' });
          }
        }}
        fullWidth
      />

      <Modal
        visible={Boolean(resultOutcome)}
        transparent
        animationType="slide"
        onRequestClose={() => setResultOutcome(null)}
      >
        <View
          style={[
            miniGameStyles.modalBackdrop,
            { backgroundColor: theme.colors.overlay },
          ]}
        >
          <View
            style={[
              miniGameStyles.resultSheet,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.gold,
              },
            ]}
          >
            <Text variant="display">🎡</Text>
            <Text variant="micro" color="gold">
              WHEEL PRIZE UNLOCKED
            </Text>
            <Text variant="h1" align="center">
              {resultOutcome?.segment.label}
            </Text>
            <Text variant="body" color="secondary" align="center">
              {resultOutcome?.segment.kind === 'COINS'
                ? 'Added directly to your Drop Coin balance!'
                : resultOutcome?.segment.kind === 'FREEZE'
                  ? 'Added to your Streak Freeze shields!'
                  : resultOutcome?.segment.kind === 'SCRATCH'
                    ? 'Added to your bonus scratch plays!'
                    : 'Saved in your Reward Vault!'}
            </Text>

            {resultOutcome?.vaultReward ? (
              <Button
                label="Open Reward Vault"
                variant="gold"
                fullWidth
                onPress={() => {
                  setResultOutcome(null);
                  navigation.navigate('RewardVault');
                }}
              />
            ) : null}

            <Button
              label="Done"
              variant="primary"
              fullWidth
              onPress={() => setResultOutcome(null)}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
