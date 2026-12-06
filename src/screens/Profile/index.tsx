import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  CountdownTimer,
  Icon,
  SafeImage,
  showToast,
  Text,
} from '../../components';
import { PRODUCT_ASSETS } from '../../data/productAssets';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import { selectStreakHistory, selectUser } from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import {
  getMembershipTier,
  getXpForNextLevel,
  type ThemePreference,
} from '../../store/userSlice';
import { useTheme } from '../../theme';
import { triggerHaptic } from '../../utils/haptics';
import { getNextLocalMidnight, getShiftedLocalDateKey } from '../../utils/time';
import { profileStyles } from './styles';

const SEVEN_DAY_REWARDS = [50, 65, 80, 95, 110, 125, 250];

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'ProfileTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

const MEMBERSHIP_TIERS = [
  {
    levelRequired: 1,
    name: 'Bronze',
    xpRequiredLabel: '0 XP',
    benefit: '5+1 Virat Kohli Tee & standard milestone offers',
  },
  {
    levelRequired: 2,
    name: 'Silver',
    xpRequiredLabel: '500 XP',
    benefit: '10% lower spend goals & +1 bonus Spin per order',
  },
  {
    levelRequired: 3,
    name: 'Gold',
    xpRequiredLabel: '1,500 XP',
    benefit: '20% lower goals (Movie Ticket unlocks at ₹8,000)',
  },
  {
    levelRequired: 4,
    name: 'Obsidian VIP',
    xpRequiredLabel: '2,500 XP',
    benefit: 'Early Flash Drop access & complimentary express gift wrap',
  },
];

const THEME_OPTIONS: Array<{ key: ThemePreference; label: string }> = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

export default function ProfileScreen({ navigation }: Props) {
  const theme = useTheme();
  const user = useAppStore(selectUser);
  const streakHistory = useAppStore(selectStreakHistory);
  const setThemePreference = useAppStore(state => state.setThemePreference);
  const claimDailyCheckIn = useAppStore(state => state.claimDailyCheckIn);
  const logout = useAppStore(state => state.logout);
  const resetDemoData = useAppStore(state => state.resetDemoData);
  const [refreshing, setRefreshing] = useState(false);
  const tapStateRef = useRef({ count: 0, lastTapAt: 0 });

  const todayKey = getShiftedLocalDateKey(user.debugDayOffset);
  const canClaimToday = user.lastCheckInDate !== todayKey;
  const completedDaysInCycle =
    user.streak === 0 ? 0 : user.streak % 7 === 0 ? 7 : user.streak % 7;

  const tier = getMembershipTier(user.level);
  const nextLevelXp = getXpForNextLevel(user.level);
  const xpRatio = Math.min(1, Math.max(0, user.xp / nextLevelXp));

  const handleClaimDaily = () => {
    const res = claimDailyCheckIn(todayKey);
    if (!res.claimed) {
      return;
    }
    triggerHaptic('success');
    showToast(`Day ${res.newStreak} Streak! +${res.coinsAwarded} coins`, 'reward');
  };

  const handleVersionTap = () => {
    const now = Date.now();
    const withinWindow = now - tapStateRef.current.lastTapAt < 2500;
    const nextCount = withinWindow ? tapStateRef.current.count + 1 : 1;
    tapStateRef.current = { count: nextCount, lastTapAt: now };

    if (nextCount >= 5) {
      tapStateRef.current = { count: 0, lastTapAt: 0 };
      triggerHaptic('medium');
      showToast('QA Event Tracker unlocked', 'info');
      navigation.navigate('DebugTracker');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 450);
  };

  const handleResetDemo = () => {
    Alert.alert(
      'Reset Demo Data?',
      'This clears your cart, vault, streak, and returns to login.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            triggerHaptic('warning');
            resetDemoData();
            showToast('Demo data reset', 'info');
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        profileStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView
        contentContainerStyle={profileStyles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Membership Tier & XP Card */}
        <View
          style={[
            profileStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={profileStyles.profileHeader}>
            <View
              style={[
                profileStyles.avatar,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text variant="h1" color="inverse">
                {user.name.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={profileStyles.profileMeta}>
              <Text variant="h1">{user.name}</Text>
              <Text variant="caption" color="secondary">
                {user.isGuest ? 'Guest Member' : user.phone}
                {user.birthdayDate ? ` • Birthday ${user.birthdayDate}` : ''}
              </Text>
            </View>
            <View
              style={[
                profileStyles.tierPill,
                {
                  backgroundColor: theme.colors.secondarySurface,
                  borderColor: theme.colors.secondary,
                },
              ]}
            >
              <Text variant="micro" color="gold">
                {tier.tierName.toUpperCase()}
              </Text>
            </View>
          </View>

          {user.isGuest ? (
            <Button
              label="Sign In with Mobile OTP"
              variant="primary"
              onPress={() => navigation.navigate('Auth')}
              fullWidth
            />
          ) : (
            <Button
              label="Sign Out"
              variant="outline"
              compact
              onPress={() => {
                triggerHaptic('light');
                logout();
                showToast('Signed out to Guest mode', 'info');
              }}
            />
          )}

          <View style={profileStyles.rowBetween}>
            <Text variant="caption" color="secondary">
              {tier.nextTierName
                ? `Progress to ${tier.nextTierName}`
                : 'Top Membership Tier'}
            </Text>
            <Text variant="caption" color="gold">
              {user.xp} / {nextLevelXp} XP
            </Text>
          </View>
          <View
            style={[
              profileStyles.trackOuter,
              { backgroundColor: theme.colors.surfaceElevated },
            ]}
          >
            <View
              style={[
                profileStyles.trackFill,
                {
                  width: `${Math.round(xpRatio * 100)}%`,
                  backgroundColor: theme.colors.secondary,
                },
              ]}
            />
          </View>
          <Text variant="caption" color="secondary">
            {tier.summary}
          </Text>

          <View style={profileStyles.tierList}>
            {MEMBERSHIP_TIERS.map(item => {
              const unlocked = user.level >= item.levelRequired;
              const isCurrent = tier.tierName === item.name;
              return (
                <View
                  key={item.name}
                  style={[
                    profileStyles.tierRow,
                    {
                      backgroundColor: isCurrent
                        ? theme.colors.secondarySurface
                        : theme.colors.surfaceElevated,
                      borderColor: isCurrent
                        ? theme.colors.secondary
                        : theme.colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      profileStyles.tierBadge,
                      {
                        backgroundColor: unlocked
                          ? theme.colors.secondary
                          : theme.colors.surface,
                      },
                    ]}
                  >
                    <Icon
                      name={unlocked ? 'check' : 'lock'}
                      size={13}
                      color={
                        unlocked
                          ? theme.colors.white
                          : theme.colors.textMuted
                      }
                    />
                  </View>
                  <View style={profileStyles.tierInfo}>
                    <View style={profileStyles.rowBetween}>
                      <Text variant="bodyBold">{item.name}</Text>
                      <Text
                        variant="micro"
                        color={unlocked ? 'gold' : 'muted'}
                      >
                        {unlocked ? 'UNLOCKED' : item.xpRequiredLabel}
                      </Text>
                    </View>
                    <Text variant="caption" color="secondary">
                      {item.benefit}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Visual Instagram 100K Sponsorship Banner */}
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            navigation.navigate('InstagramChallenge');
          }}
          accessibilityRole="button"
          accessibilityLabel="Open Instagram 100K Views Sponsorship Challenge"
          style={[
            profileStyles.igBanner,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View
            style={[
              profileStyles.igHeroWrap,
              { backgroundColor: theme.colors.surfaceElevated },
            ]}
          >
            <SafeImage
              uri={PRODUCT_ASSETS.igCreatorReel}
              fallbackText="IG"
              style={profileStyles.igHeroImg}
            />
            <View
              style={[
                profileStyles.igOverlayBadge,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Icon
                name="instagram"
                size={13}
                color={theme.colors.secondary}
              />
              <Text variant="micro" color="gold">
                CREATOR SPONSORSHIP • 100K VIEWS
              </Text>
            </View>
          </View>

          <View style={profileStyles.igBody}>
            <Text variant="h2">
              Post a Reel on Instagram — We Sponsor Your Next Gifts
            </Text>
            <Text variant="caption" color="secondary">
              {user.instagramEntry
                ? `Submitted ${user.instagramEntry.handle} • ${user.instagramEntry.views.toLocaleString(
                    'en-IN',
                  )} / 100,000 views tracked`
                : 'Unbox your drop & tag @factori.drops. Hit 100K views to get your next collector gifts sponsored.'}
            </Text>

            <View style={profileStyles.igThumbRow}>
              <View style={profileStyles.igThumbGroup}>
                <SafeImage
                  uri={PRODUCT_ASSETS.viratSignedTee}
                  fallbackText="18"
                  style={profileStyles.igMiniThumb}
                />
                <SafeImage
                  uri={PRODUCT_ASSETS.igUnboxingHaul}
                  fallbackText="UN"
                  style={profileStyles.igMiniThumb}
                />
                <SafeImage
                  uri={PRODUCT_ASSETS.igStudioFlatlay}
                  fallbackText="FL"
                  style={profileStyles.igMiniThumb}
                />
              </View>

              <View
                style={[
                  profileStyles.igCtaPill,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text variant="micro" color="inverse">
                  {user.instagramEntry ? 'Track Views' : 'Join Now'}
                </Text>
                <Icon
                  name="chevronRight"
                  size={11}
                  color={theme.colors.primaryText}
                />
              </View>
            </View>
          </View>
        </Pressable>

        {/* Daily Streak */}
        <View
          style={[
            profileStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={profileStyles.rowBetween}>
            <Text variant="h2">Daily Streak</Text>
            <Text variant="caption" color="gold">
              {user.streak}d Streak • {user.streakFreezes} Freeze
            </Text>
          </View>
          <View style={profileStyles.calendarRow}>
            {SEVEN_DAY_REWARDS.map((rewardCoins, idx) => {
              const dayNum = idx + 1;
              const isDone = dayNum <= completedDaysInCycle;
              const isDay7 = dayNum === 7;
              return (
                <View
                  key={dayNum}
                  style={[
                    profileStyles.dayBox,
                    {
                      backgroundColor: isDone
                        ? theme.colors.secondarySurface
                        : theme.colors.surfaceElevated,
                      borderColor: isDone
                        ? theme.colors.secondary
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    variant="micro"
                    color={isDone || isDay7 ? 'gold' : 'secondary'}
                  >
                    D{dayNum}
                  </Text>
                  <Text variant="caption">
                    {isDone ? 'Done' : isDay7 ? 'Gift' : `+${rewardCoins}`}
                  </Text>
                </View>
              );
            })}
          </View>
          {canClaimToday ? (
            <Button
              label="Claim today's reward"
              variant="gold"
              haptic="success"
              onPress={handleClaimDaily}
              fullWidth
            />
          ) : (
            <View style={profileStyles.rowBetween}>
              <Text variant="caption" color="gold">
                Claimed today
              </Text>
              <CountdownTimer
                targetTimestamp={getNextLocalMidnight()}
                prefix="Resets in "
                color="secondary"
              />
            </View>
          )}
          {streakHistory.slice(0, 4).map(item => (
            <View
              key={item.date}
              style={[
                profileStyles.historyRow,
                { borderBottomColor: theme.colors.border },
              ]}
            >
              <Text variant="caption" color="secondary">
                {item.date} • Day {item.streak}
                {item.usedFreeze ? ' (Freeze used)' : ''}
              </Text>
              <Text variant="caption" color="gold">
                +{item.coinsAwarded} coins
              </Text>
            </View>
          ))}
        </View>

        {/* Appearance & Demo */}
        <View
          style={[
            profileStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="h2">Appearance & Demo</Text>
          <View style={profileStyles.themeRow}>
            {THEME_OPTIONS.map(opt => {
              const active = user.themePreference === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => {
                    triggerHaptic('light');
                    setThemePreference(opt.key);
                  }}
                  style={[
                    profileStyles.themeChip,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.surfaceElevated,
                      borderColor: active
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    variant="caption"
                    color={active ? 'inverse' : 'primary'}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Button
            label="Reset Demo Data"
            variant="outline"
            onPress={handleResetDemo}
            fullWidth
          />
        </View>

        <Pressable
          onPress={handleVersionTap}
          accessibilityRole="button"
          accessibilityLabel="App version 0.0.1"
          style={profileStyles.versionFooter}
        >
          <Text variant="caption" color="muted">
            factori v0.0.1 (build 7)
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
