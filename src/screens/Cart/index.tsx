import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  EmptyState,
  GiftBoxItem,
  ProgressLadder,
  SafeImage,
  showToast,
  Text,
} from '../../components';
import { CELEBRITIES, getCelebrityById } from '../../data/celebrities';
import { QUEST_IDS } from '../../data/quests';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../../navigation/types';
import {
  selectCartItems,
  selectIsFreeShippingUnlocked,
  selectNextLockedNudge,
  selectPaidSubtotal,
  selectQuestProgressById,
  selectQuests,
  selectQuestsProgress,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { cartStyles } from './styles';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'CartTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

const STANDARD_SHIPPING_FEE = 199;

export default function CartScreen({ navigation }: Props) {
  const theme = useTheme();
  const cartItems = useAppStore(selectCartItems);
  const paidSubtotal = useAppStore(selectPaidSubtotal);
  const quests = useAppStore(selectQuests);
  const progress = useAppStore(selectQuestsProgress);
  const buy5Progress = useAppStore(
    selectQuestProgressById(QUEST_IDS.CLOTHING_BUY_5_GET_FREE),
  );
  const nextNudge = useAppStore(selectNextLockedNudge);
  const freeShippingUnlocked = useAppStore(selectIsFreeShippingUnlocked);
  const userLevel = useAppStore(state => state.user.level);
  const isGuest = useAppStore(state => state.user.isGuest);
  const celebrityId = useAppStore(state => state.user.selectedCelebrityId);
  const giftRecipient = useAppStore(state => state.user.giftRecipient);
  const setCelebrity = useAppStore(state => state.setCelebrity);
  const setGiftRecipient = useAppStore(state => state.setGiftRecipient);
  const updateQuantity = useAppStore(state => state.updateQuantity);
  const removeItem = useAppStore(state => state.removeItem);

  const celebrity = getCelebrityById(celebrityId);
  const paidItems = cartItems.filter(item => !item.isGift);
  const shippingFee = freeShippingUnlocked ? 0 : STANDARD_SHIPPING_FEE;
  const orderTotal = paidSubtotal + shippingFee;

  let nudgeText = 'All spend-ladder milestones unlocked!';
  if (nextNudge) {
    nudgeText =
      nextNudge.type === 'BUY_N_GET_FREE'
        ? `Add ${nextNudge.remaining} more ${
            nextNudge.remaining === 1 ? 'product' : 'products'
          } to unlock your free ${celebrity.name} Signed T-Shirt`
        : `Add ${formatINR(nextNudge.remaining)} more to unlock ${nextNudge.rewardTitle}`;
  }

  const handleProceedToCheckout = () => {
    if (isGuest) {
      triggerHaptic('warning');
      showToast('Please sign in before proceeding to payment', 'info');
      navigation.navigate('Auth');
      return;
    }
    navigation.navigate('Checkout');
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        cartStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={cartStyles.header}>
        <View>
          <Text variant="h1">Your Cart</Text>
          <Text variant="caption" color="secondary">
            {paidItems.reduce((sum, i) => sum + i.quantity, 0)} paid items
          </Text>
        </View>
      </View>

      {paidItems.length === 0 ? (
        <EmptyState
          iconText="Cart"
          title="Your cart is empty"
          description="Buy 5 products to unlock a free Virat Kohli Signed T-Shirt, plus free shipping & movie tickets."
          actionLabel="Browse Drops"
          onAction={() => navigation.navigate('BrowseTab')}
        />
      ) : (
        <ScrollView contentContainerStyle={cartStyles.scrollContent}>
          <ProgressLadder
            quests={quests}
            progress={progress}
            paidSubtotal={paidSubtotal}
            userLevel={userLevel}
          />

          <View
            style={[
              cartStyles.nudgeBanner,
              {
                backgroundColor: theme.colors.primarySurface,
                borderColor: theme.colors.primary,
              },
            ]}
          >
            <Text variant="bodyBold" color="brand">
              {nudgeText}
            </Text>
          </View>

          <GiftBoxItem
            unlocked={buy5Progress?.unlocked ?? false}
            currentClothingCount={buy5Progress?.current ?? 0}
            targetClothingCount={buy5Progress?.target ?? 5}
            celebrityName={celebrity.name}
            rewardTitle={celebrity.signedReward.title}
          />

          <View style={cartStyles.celebRow}>
            {CELEBRITIES.map(item => {
              const active = item.id === celebrity.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    triggerHaptic('light');
                    setCelebrity(item.id);
                  }}
                  style={[
                    cartStyles.celebChip,
                    {
                      backgroundColor: active
                        ? theme.colors.goldSurface
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.gold
                        : theme.colors.border,
                    },
                  ]}
                >
                  <Text variant="caption" color={active ? 'gold' : 'secondary'}>
                    {active ? '✓ ' : ''}
                    {item.name} Signed Tee
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {paidItems.map(item => (
            <View
              key={item.lineId}
              style={[
                cartStyles.itemRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <SafeImage
                uri={item.product.images[0]}
                fallbackText={item.product.brand}
                style={cartStyles.thumb}
              />
              <View style={cartStyles.itemInfo}>
                <Text variant="caption" color="secondary">
                  {item.product.brand}
                </Text>
                <Text variant="bodyBold" numberOfLines={1}>
                  {item.product.name}
                </Text>
                {item.selectedSize || item.selectedColor ? (
                  <Text variant="caption" color="muted">
                    {[item.selectedSize, item.selectedColor]
                      .filter(Boolean)
                      .join(' • ')}
                  </Text>
                ) : null}

                <View style={cartStyles.qtyRow}>
                  <Text variant="bodyBold">
                    {formatINR(item.product.price * item.quantity)}
                  </Text>

                  <View
                    style={[
                      cartStyles.stepper,
                      { borderColor: theme.colors.border },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        triggerHaptic('light');
                        updateQuantity(item.lineId, -1);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Decrease quantity of ${item.product.name}`}
                      style={cartStyles.stepBtn}
                    >
                      <Text variant="bodyBold">−</Text>
                    </Pressable>
                    <Text variant="bodyBold">{item.quantity}</Text>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('light');
                        updateQuantity(item.lineId, 1);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Increase quantity of ${item.product.name}`}
                      style={cartStyles.stepBtn}
                    >
                      <Text variant="bodyBold">+</Text>
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => {
                      triggerHaptic('light');
                      removeItem(item.lineId);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.product.name}`}
                  >
                    <Text variant="caption" color="error">
                      Remove
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}

          {giftRecipient ? (
            <View
              style={[
                cartStyles.giftWrapCard,
                {
                  backgroundColor: theme.colors.secondarySurface,
                  borderColor: theme.colors.secondary,
                },
              ]}
            >
              <View style={cartStyles.giftWrapInfo}>
                <Text variant="micro" color="gold">
                  GIFT WRAP • {giftRecipient.occasion.toUpperCase()}
                </Text>
                <Text variant="bodyBold">
                  Sending to {giftRecipient.recipientName} (+100 XP)
                </Text>
                {giftRecipient.message ? (
                  <Text variant="caption" color="secondary" numberOfLines={2}>
                    Note: "{giftRecipient.message}"
                  </Text>
                ) : null}
              </View>
              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  setGiftRecipient(null);
                }}
              >
                <Text variant="caption" color="secondary">
                  Remove
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View
            style={[
              cartStyles.summaryCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text variant="h2">Order Summary</Text>
            <View style={cartStyles.summaryRow}>
              <Text variant="body" color="secondary">
                Paid Subtotal
              </Text>
              <Text variant="bodyBold">{formatINR(paidSubtotal)}</Text>
            </View>
            <View style={cartStyles.summaryRow}>
              <Text variant="body" color="secondary">
                Signed Celebrity Gift
              </Text>
              <Text
                variant="bodyBold"
                color={buy5Progress?.unlocked ? 'success' : 'muted'}
              >
                {buy5Progress?.unlocked ? 'FREE' : 'Locked'}
              </Text>
            </View>
            <View style={cartStyles.summaryRow}>
              <Text variant="body" color="secondary">
                Shipping
              </Text>
              <Text
                variant="bodyBold"
                color={freeShippingUnlocked ? 'success' : 'primary'}
              >
                {freeShippingUnlocked ? 'FREE' : formatINR(STANDARD_SHIPPING_FEE)}
              </Text>
            </View>
            <View
              style={[
                cartStyles.divider,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <View style={cartStyles.summaryRow}>
              <Text variant="h2">Total</Text>
              <Text variant="h1">{formatINR(orderTotal)}</Text>
            </View>
          </View>

          <Button
            label={
              isGuest
                ? `Sign In to Checkout • ${formatINR(orderTotal)}`
                : `Proceed to Checkout • ${formatINR(orderTotal)}`
            }
            onPress={handleProceedToCheckout}
            haptic="medium"
            fullWidth
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
