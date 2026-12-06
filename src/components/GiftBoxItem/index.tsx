import LottieView from 'lottie-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import confettiAnimation from '../../assets/lottie/confetti.json';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { Icon } from '../Icon';
import { Text } from '../Text';
import { giftBoxStyles } from './styles';

export type GiftBoxItemProps = {
  unlocked: boolean;
  currentClothingCount: number;
  targetClothingCount: number;
  celebrityName: string;
  rewardTitle: string;
};

export function GiftBoxItem({
  unlocked,
  currentClothingCount,
  targetClothingCount,
  celebrityName,
  rewardTitle,
}: GiftBoxItemProps) {
  const theme = useTheme();
  const prevUnlocked = useRef(unlocked);
  const [showConfetti, setShowConfetti] = useState(false);

  const shakeX = useSharedValue(0);
  const boxScale = useSharedValue(1);

  useEffect(() => {
    if (!prevUnlocked.current && unlocked) {
      triggerHaptic('success');
      setShowConfetti(true);
      shakeX.value = withSequence(
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(-6, { duration: 60 }),
        withTiming(6, { duration: 60 }),
        withTiming(0, { duration: 60 }),
      );
      boxScale.value = withSequence(
        withTiming(1.06, { duration: 160 }),
        withTiming(1, { duration: 180 }),
      );
      const timer = setTimeout(() => setShowConfetti(false), 1600);
      prevUnlocked.current = unlocked;
      return () => clearTimeout(timer);
    }

    prevUnlocked.current = unlocked;
    return undefined;
  }, [boxScale, shakeX, unlocked]);

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: boxScale.value }],
  }));

  const remaining = Math.max(0, targetClothingCount - currentClothingCount);

  return (
    <Animated.View
      style={[
        giftBoxStyles.card,
        {
          backgroundColor: unlocked
            ? theme.colors.goldSurface
            : theme.colors.surface,
          borderColor: unlocked ? theme.colors.gold : theme.colors.border,
        },
        unlocked ? giftBoxStyles.cardSolid : giftBoxStyles.cardDashed,
        animatedBoxStyle,
      ]}
      accessibilityLabel={
        unlocked
          ? `Unlocked free celebrity gift: ${rewardTitle}`
          : `Locked signed tee gift: add ${remaining} more items`
      }
    >
      <View style={giftBoxStyles.row}>
        <View
          style={[
            giftBoxStyles.iconWrap,
            {
              backgroundColor: unlocked
                ? theme.colors.gold
                : theme.colors.surfaceElevated,
            },
          ]}
        >
          <Icon
            name={unlocked ? 'gift' : 'lock'}
            size={24}
            color={unlocked ? theme.colors.white : theme.colors.textSecondary}
          />
        </View>

        <View style={giftBoxStyles.textCol}>
          <Text variant="bodyBold" numberOfLines={2}>
            {unlocked ? rewardTitle : `${celebrityName} Signed T-Shirt (Free)`}
          </Text>
          <Text variant="caption" color={unlocked ? 'gold' : 'secondary'}>
            {unlocked
              ? `Unlocked! 6th item FREE • Signed by ${celebrityName}`
              : `Add ${remaining} more ${
                  remaining === 1 ? 'product' : 'products'
                } (${currentClothingCount}/${targetClothingCount})`}
          </Text>
          <View style={giftBoxStyles.badgeRow}>
            <View
              style={[
                giftBoxStyles.pill,
                {
                  backgroundColor: unlocked
                    ? theme.colors.success
                    : theme.colors.primarySurface,
                },
              ]}
            >
              <Text
                variant="micro"
                color={unlocked ? 'inverse' : 'brand'}
              >
                {unlocked ? 'FREE GIFT IN CART' : 'BUY 5 GET 6TH FREE'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {showConfetti ? (
        <View style={giftBoxStyles.lottieOverlay} pointerEvents="none">
          <LottieView
            source={confettiAnimation}
            autoPlay
            loop={false}
            style={giftBoxStyles.lottieOverlay}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}
