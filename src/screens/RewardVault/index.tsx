import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  EmptyState,
  PerforatedTicket,
  SafeImage,
  showToast,
  Text,
} from '../../components';
import type { RootStackParamList } from '../../navigation/types';
import {
  selectVaultBadges,
  selectVaultRewards,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { vaultStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'RewardVault'>;
type VaultTabKey = 'TICKETS' | 'SIGNED' | 'COUPONS' | 'BADGES';

export default function RewardVaultScreen({ navigation }: Props) {
  const theme = useTheme();
  const vault = useAppStore(selectVaultRewards);
  const badges = useAppStore(selectVaultBadges);
  const toggleUsed = useAppStore(state => state.toggleVaultRewardUsed);

  const [activeTab, setActiveTab] = useState<VaultTabKey>('TICKETS');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 350);
  };

  const tickets = useMemo(
    () => vault.filter(v => v.reward.kind === 'TICKET' && v.opened),
    [vault],
  );
  const signedItems = useMemo(
    () => vault.filter(v => v.reward.kind === 'ITEM' && v.opened),
    [vault],
  );
  const coupons = useMemo(
    () => vault.filter(v => v.reward.kind === 'COUPON' && v.opened),
    [vault],
  );

  const tabs: Array<{ key: VaultTabKey; label: string; count: number }> = [
    { key: 'TICKETS', label: 'Tickets', count: tickets.length },
    { key: 'SIGNED', label: 'Signed Items', count: signedItems.length },
    { key: 'COUPONS', label: 'Coupons', count: coupons.length },
    { key: 'BADGES', label: 'Badges', count: badges.length },
  ];

  const handleNavigateBrowse = () =>
    navigation.navigate('MainTabs', { screen: 'BrowseTab' });

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        vaultStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={vaultStyles.tabsScroll}
        >
          {tabs.map(tab => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  triggerHaptic('light');
                  setActiveTab(tab.key);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  vaultStyles.tabChip,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: active
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={active ? 'inverse' : 'secondary'}
                >
                  {tab.label} ({tab.count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {activeTab === 'TICKETS' ? (
        tickets.length === 0 ? (
          <EmptyState
            iconText="🎬"
            title="No movie tickets yet"
            description="Cross ₹10,000 (or ₹8,000 at Level 3) at checkout to unlock a free cinema pass."
            actionLabel="Browse Drops"
            onAction={handleNavigateBrowse}
          />
        ) : (
          <ScrollView
            contentContainerStyle={vaultStyles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.colors.primary}
              />
            }
          >
            {tickets.map(ticket => (
              <PerforatedTicket
                key={ticket.id}
                item={ticket}
                onToggleUsed={id => {
                  triggerHaptic('light');
                  toggleUsed(id);
                }}
              />
            ))}
          </ScrollView>
        )
      ) : null}

      {activeTab === 'SIGNED' ? (
        signedItems.length === 0 ? (
          <EmptyState
            iconText="✍️"
            title="No signed tees yet"
            description="Buy 5 products and check out to unlock a free 6th Signed T-Shirt by Virat Kohli or MS Dhoni."
            actionLabel="Shop Drops"
            onAction={handleNavigateBrowse}
          />
        ) : (
          <ScrollView
            contentContainerStyle={vaultStyles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.colors.primary}
              />
            }
          >
            {signedItems.map(item => {
              const isUsed = Boolean(item.used);
              return (
                <View
                  key={item.id}
                  style={[
                    vaultStyles.card,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: isUsed
                        ? theme.colors.border
                        : theme.colors.gold,
                    },
                    isUsed && vaultStyles.usedCard,
                  ]}
                >
                  <View style={vaultStyles.signedRow}>
                    {item.reward.imageUrl ? (
                      <SafeImage
                        uri={item.reward.imageUrl}
                        fallbackText={item.celebrityName ?? 'S'}
                        style={vaultStyles.signedImage}
                      />
                    ) : null}
                    <View style={vaultStyles.signedInfo}>
                      <Text variant="micro" color="gold">
                        SIGNED COLLECTIBLE
                      </Text>
                      <Text variant="bodyBold">{item.reward.title}</Text>
                      {item.celebrityName ? (
                        <Text variant="caption" color="secondary">
                          Autographed by {item.celebrityName}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={vaultStyles.rowBetween}>
                    <View
                      style={[
                        vaultStyles.pill,
                        {
                          backgroundColor: isUsed
                            ? theme.colors.surfaceElevated
                            : theme.colors.goldSurface,
                        },
                      ]}
                    >
                      <Text
                        variant="micro"
                        color={isUsed ? 'muted' : 'gold'}
                      >
                        {isUsed ? 'CLAIMED / SHIPPED' : 'READY TO CLAIM'}
                      </Text>
                    </View>
                    <Button
                      label={isUsed ? 'Mark Unused' : 'Mark Claimed'}
                      variant="outline"
                      compact
                      onPress={() => toggleUsed(item.id)}
                    />
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )
      ) : null}

      {activeTab === 'COUPONS' ? (
        coupons.length === 0 ? (
          <EmptyState
            iconText="🏷️"
            title="No coupons in vault"
            description="Open Mystery Boxes or reach the Grand Collector spend tier to earn extra discount coupons."
            actionLabel="Browse Drops"
            onAction={handleNavigateBrowse}
          />
        ) : (
          <ScrollView
            contentContainerStyle={vaultStyles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.colors.primary}
              />
            }
          >
            {coupons.map(coupon => {
              const isUsed = Boolean(coupon.used);
              return (
                <View
                  key={coupon.id}
                  style={[
                    vaultStyles.card,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: isUsed
                        ? theme.colors.border
                        : theme.colors.primary,
                    },
                    isUsed && vaultStyles.usedCard,
                  ]}
                >
                  <View style={vaultStyles.rowBetween}>
                    <Text variant="h2">{coupon.code ?? 'VIPDROP'}</Text>
                    <View
                      style={[
                        vaultStyles.pill,
                        {
                          backgroundColor: isUsed
                            ? theme.colors.surfaceElevated
                            : theme.colors.successSurface,
                        },
                      ]}
                    >
                      <Text
                        variant="micro"
                        color={isUsed ? 'muted' : 'success'}
                      >
                        {isUsed ? 'USED' : 'UNUSED'}
                      </Text>
                    </View>
                  </View>

                  <Text variant="body">{coupon.reward.title}</Text>
                  {coupon.reward.value ? (
                    <Text variant="caption" color="secondary">
                      Discount value: {formatINR(coupon.reward.value)} (apply at
                      Checkout)
                    </Text>
                  ) : null}

                  <View style={vaultStyles.rowBetween}>
                    <Button
                      label="Copy Code"
                      variant="ghost"
                      compact
                      onPress={() =>
                        showToast(
                          `Code ${coupon.code ?? 'VIPDROP'} ready for Checkout`,
                          'info',
                        )
                      }
                    />
                    <Button
                      label={isUsed ? 'Mark Unused' : 'Mark Used'}
                      variant="outline"
                      compact
                      onPress={() => toggleUsed(coupon.id)}
                    />
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )
      ) : null}

      {activeTab === 'BADGES' ? (
        badges.length === 0 ? (
          <EmptyState
            iconText="🏅"
            title="No badges earned yet"
            description="Complete an order or unlock your first quest to earn collector badges."
            actionLabel="Explore Catalog"
            onAction={handleNavigateBrowse}
          />
        ) : (
          <ScrollView
            contentContainerStyle={vaultStyles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.colors.primary}
              />
            }
          >
            {badges.map(badge => (
              <View
                key={badge.id}
                style={[
                  vaultStyles.card,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.gold,
                  },
                ]}
              >
                <View style={vaultStyles.badgeRow}>
                  <View
                    style={[
                      vaultStyles.badgeIcon,
                      { backgroundColor: theme.colors.goldSurface },
                    ]}
                  >
                    <Text variant="h1">{badge.icon}</Text>
                  </View>
                  <View style={vaultStyles.signedInfo}>
                    <Text variant="h2">{badge.title}</Text>
                    <Text variant="caption" color="secondary">
                      {badge.description}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        )
      ) : null}
    </SafeAreaView>
  );
}
