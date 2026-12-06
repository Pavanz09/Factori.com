import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LottieView from 'lottie-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import confettiAnimation from '../../assets/lottie/confetti.json';
import { Button, EmptyState, SafeImage, Text } from '../../components';
import type { RootStackParamList } from '../../navigation/types';
import {
  selectPendingRevealIds,
  selectVaultRewards,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import type { VaultReward } from '../../types';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { revealStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'RewardReveal'>;

const ICON_BY_KIND: Record<string, string> = {
  ITEM: '✍️',
  TICKET: '🎬',
  COINS: '🪙',
  COUPON: '🏷️',
  SHIPPING: '🚚',
  SCRATCH: '✨',
};

export default function RewardRevealScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const vault = useAppStore(selectVaultRewards);
  const pendingIds = useAppStore(selectPendingRevealIds);
  const openMysteryBox = useAppStore(state => state.openMysteryBox);
  const clearPendingReveal = useAppStore(state => state.clearPendingReveal);

  const targetIds = useMemo(
    () => route.params?.vaultRewardIds ?? pendingIds,
    [pendingIds, route.params?.vaultRewardIds],
  );

  const rewardsToReveal = useMemo(
    () =>
      targetIds
        .map(id => vault.find(v => v.id === id))
        .filter((v): v is VaultReward => Boolean(v)),
    [targetIds, vault],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [boxOpenedLocally, setBoxOpenedLocally] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const shakeX = useSharedValue(0);
  const boxScale = useSharedValue(0.94);

  const currentReward = rewardsToReveal[currentIndex];
  const currentRewardId = currentReward?.id;
  const isUnopenedMystery =
    currentReward?.source === 'MYSTERY_BOX' && !currentReward.opened;

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  // Trigger entrance shake only when advancing to a new reward card so opening
  // a Mystery Box in place does not reset boxOpenedLocally mid-reveal.
  useEffect(() => {
    if (!currentRewardId) {
      return;
    }
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    setBoxOpenedLocally(false);
    setShowConfetti(false);
    triggerHaptic('medium');

    shakeX.value = withSequence(
      withTiming(-10, { duration: 70 }),
      withTiming(10, { duration: 70 }),
      withTiming(-8, { duration: 70 }),
      withTiming(8, { duration: 70 }),
      withTiming(0, { duration: 70 }),
    );
    boxScale.value = withSpring(1, { damping: 12, stiffness: 150 });

    if (!isUnopenedMystery) {
      revealTimerRef.current = setTimeout(() => {
        triggerHaptic('success');
        setBoxOpenedLocally(true);
        setShowConfetti(true);
      }, 420);
    }

    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxScale, currentIndex, currentRewardId, shakeX]);

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: boxScale.value }],
  }));

  const handleOpenBox = () => {
    if (!currentReward) {
      return;
    }
    triggerHaptic('medium');
    shakeX.value = withSequence(
      withTiming(-12, { duration: 60 }),
      withTiming(12, { duration: 60 }),
      withTiming(-8, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
    openMysteryBox(currentReward.id);

    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = setTimeout(() => {
      triggerHaptic('success');
      setBoxOpenedLocally(true);
      setShowConfetti(true);
    }, 260);
  };

  const finishToVault = () => {
    rewardsToReveal.forEach(item => {
      if (item.source === 'MYSTERY_BOX' && !item.opened) {
        openMysteryBox(item.id);
      }
    });
    clearPendingReveal();
    navigation.replace('RewardVault');
  };

  const handleNext = () => {
    setShowConfetti(false);
    if (currentIndex + 1 < rewardsToReveal.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      finishToVault();
    }
  };

  if (!currentReward) {
    return (
      <SafeAreaView
        style={[
          revealStyles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <EmptyState
          iconText="🎁"
          title="No pending rewards"
          description="Check your Reward Vault to inspect all unlocked tickets, signed items, and coupons."
          actionLabel="Open Reward Vault"
          onAction={() => navigation.replace('RewardVault')}
        />
      </SafeAreaView>
    );
  }

  const isRevealed = !isUnopenedMystery && boxOpenedLocally;
  const isLast = currentIndex + 1 >= rewardsToReveal.length;

  return (
    <SafeAreaView
      style={[
        revealStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={revealStyles.topBar}>
        <Text variant="caption" color="secondary">
          Reward {currentIndex + 1} of {rewardsToReveal.length}
        </Text>
        <Pressable
          onPress={finishToVault}
          accessibilityRole="button"
          accessibilityLabel="Skip reward reveal"
        >
          <Text variant="bodyBold" color="brand">
            Skip →
          </Text>
        </Pressable>
      </View>

      <View style={revealStyles.centerStage}>
        <Animated.View
          style={[
            revealStyles.boxCard,
            {
              backgroundColor: isRevealed
                ? theme.colors.goldSurface
                : theme.colors.surface,
              borderColor: theme.colors.gold,
            },
            animatedBoxStyle,
          ]}
        >
          {isUnopenedMystery ? (
            <>
              <View
                style={[
                  revealStyles.emojiWrap,
                  { backgroundColor: theme.colors.goldSurface },
                ]}
              >
                <Text style={revealStyles.emojiText}>🎁</Text>
              </View>
              <Text variant="h1" align="center">
                Golden Mystery Box
              </Text>
              <Text variant="body" color="secondary" align="center">
                Tap below to crack open your box for coins, coupons, tickets, or
                a signed celebrity drop!
              </Text>
            </>
          ) : isRevealed ? (
            <Animated.View
              entering={FadeIn.duration(260)}
              style={revealStyles.revealedContent}
            >
              {currentReward.reward.imageUrl ? (
                <SafeImage
                  uri={currentReward.reward.imageUrl}
                  fallbackText={currentReward.celebrityName ?? 'G'}
                  style={revealStyles.rewardImage}
                />
              ) : (
                <View
                  style={[
                    revealStyles.emojiWrap,
                    { backgroundColor: theme.colors.surface },
                  ]}
                >
                  <Text style={revealStyles.emojiText}>
                    {ICON_BY_KIND[currentReward.reward.kind] ?? '🏆'}
                  </Text>
                </View>
              )}

              <View
                style={[
                  revealStyles.tagPill,
                  { backgroundColor: theme.colors.gold },
                ]}
              >
                <Text variant="micro" color="inverse">
                  {currentReward.source === 'MYSTERY_BOX'
                    ? 'MYSTERY BOX REWARD'
                    : 'QUEST REWARD UNLOCKED'}
                </Text>
              </View>

              <Text variant="h1" align="center">
                {currentReward.reward.title}
              </Text>

              {currentReward.celebrityName ? (
                <Text variant="bodyBold" color="gold" align="center">
                  Signed by {currentReward.celebrityName}
                </Text>
              ) : null}

              {currentReward.code ? (
                <Text variant="bodyBold" color="brand">
                  Code: {currentReward.code}
                </Text>
              ) : null}

              {currentReward.reward.value ? (
                <Text variant="caption" color="secondary">
                  Value:{' '}
                  {currentReward.reward.kind === 'COINS'
                    ? `${currentReward.reward.value} Coins`
                    : formatINR(currentReward.reward.value)}
                </Text>
              ) : null}
            </Animated.View>
          ) : (
            <>
              <View
                style={[
                  revealStyles.emojiWrap,
                  { backgroundColor: theme.colors.goldSurface },
                ]}
              >
                <Text style={revealStyles.emojiText}>✨</Text>
              </View>
              <Text variant="h2">Opening Reward...</Text>
            </>
          )}
        </Animated.View>

        {showConfetti ? (
          <View style={revealStyles.lottieLayer} pointerEvents="none">
            <LottieView
              source={confettiAnimation}
              autoPlay
              loop={false}
              style={revealStyles.lottieLayer}
            />
          </View>
        ) : null}
      </View>

      <View style={revealStyles.footer}>
        {isUnopenedMystery ? (
          <Button
            label="Tap to Open Mystery Box"
            variant="gold"
            haptic="medium"
            onPress={handleOpenBox}
            fullWidth
          />
        ) : (
          <Button
            label={isLast ? 'Open Reward Vault' : 'Next Reward →'}
            variant="primary"
            haptic="light"
            onPress={handleNext}
            fullWidth
          />
        )}
      </View>
    </SafeAreaView>
  );
}
