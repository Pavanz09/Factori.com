import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  CoinSlider,
  EmptyState,
  ErrorState,
  Text,
} from '../../components';
import { CHECKOUT_COUPONS, MOCK_ADDRESSES } from '../../data/mysteryBox';
import { MYSTERY_BOX_ORDER_THRESHOLD } from '../../data/quests';
import type { RootStackParamList } from '../../navigation/types';
import type { CheckoutCompletionResult } from '../../store/rewardsSlice';
import {
  selectIsFreeShippingUnlocked,
  selectPaidItemCount,
  selectPaidSubtotal,
  selectVaultRewards,
} from '../../store/selectors';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import { formatINR } from '../../utils/format';
import { triggerHaptic } from '../../utils/haptics';
import { checkoutStyles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;
type PaymentStatus = 'idle' | 'processing' | 'error' | 'success';

const SHIPPING_FEE = 199;

type CouponOption = {
  code: string;
  label: string;
  discountAmount: number;
  minSubtotal: number;
  vaultId?: string;
};

export default function CheckoutScreen({ navigation }: Props) {
  const theme = useTheme();
  const paidSubtotal = useAppStore(selectPaidSubtotal);
  const paidItemCount = useAppStore(selectPaidItemCount);
  const freeShipping = useAppStore(selectIsFreeShippingUnlocked);
  const userCoins = useAppStore(state => state.user.coins);
  const vaultRewards = useAppStore(selectVaultRewards);
  const completeCheckout = useAppStore(state => state.completeCheckout);

  const [selectedAddressId, setSelectedAddressId] = useState(
    MOCK_ADDRESSES[0].id,
  );
  const [selectedCouponCode, setSelectedCouponCode] = useState<string | null>(
    null,
  );
  const [coinsApplied, setCoinsApplied] = useState(0);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [confirmation, setConfirmation] =
    useState<CheckoutCompletionResult | null>(null);

  const availableCoupons = useMemo<CouponOption[]>(() => {
    const baseCoupons: CouponOption[] = CHECKOUT_COUPONS.map(c => ({
      code: c.code,
      label: c.title,
      discountAmount: c.discountAmount,
      minSubtotal: c.minSubtotal,
    }));

    const vaultCoupons: CouponOption[] = vaultRewards
      .filter(v => v.reward.kind === 'COUPON' && !v.used && v.code)
      .map(v => ({
        code: v.code!,
        label: `${v.reward.title} (Vault)`,
        discountAmount: v.reward.value ?? 500,
        minSubtotal: 0,
        vaultId: v.id,
      }));

    return [...vaultCoupons, ...baseCoupons];
  }, [vaultRewards]);

  const activeCoupon = availableCoupons.find(
    c => c.code === selectedCouponCode && paidSubtotal >= c.minSubtotal,
  );
  const couponDiscount = activeCoupon?.discountAmount ?? 0;
  const maxRedeemableCoins = Math.min(
    userCoins,
    Math.max(0, paidSubtotal - couponDiscount),
  );
  const effectiveCoins = Math.min(coinsApplied, maxRedeemableCoins);
  const shippingFee = freeShipping ? 0 : SHIPPING_FEE;
  const finalTotal = Math.max(
    0,
    paidSubtotal - couponDiscount - effectiveCoins + shippingFee,
  );

  const selectedAddress =
    MOCK_ADDRESSES.find(a => a.id === selectedAddressId) ?? MOCK_ADDRESSES[0];

  const handlePayNow = () => {
    triggerHaptic('medium');
    setPaymentStatus('processing');

    setTimeout(() => {
      if (simulateFailure) {
        triggerHaptic('warning');
        setSimulateFailure(false);
        setPaymentStatus('error');
        return;
      }

      const result = completeCheckout({
        paidSubtotal,
        coinsUsed: effectiveCoins,
        couponCode: activeCoupon?.code ?? null,
        couponVaultId: activeCoupon?.vaultId ?? null,
        finalTotal,
      });

      triggerHaptic('success');
      setConfirmation(result);
      setPaymentStatus('success');
    }, 900);
  };

  if (paymentStatus === 'processing') {
    return (
      <SafeAreaView
        style={[
          checkoutStyles.centeredState,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text variant="h2">Confirming payment...</Text>
        <Text variant="body" color="secondary" align="center">
          Securing your order and packing unlocked rewards
        </Text>
      </SafeAreaView>
    );
  }

  if (paymentStatus === 'error') {
    return (
      <SafeAreaView
        style={[
          checkoutStyles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ErrorState
          title="Payment declined"
          description="Your mock card gateway timed out. No coins or items were deducted."
          retryLabel="Retry Payment"
          onRetry={handlePayNow}
        />
      </SafeAreaView>
    );
  }

  if (paymentStatus === 'success' && confirmation) {
    const rewardIds = confirmation.earnedVaultRewards.map(r => r.id);
    return (
      <SafeAreaView
        style={[
          checkoutStyles.centeredState,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <View
          style={[
            checkoutStyles.confirmCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.gold,
            },
          ]}
        >
          <Text variant="display">🎉</Text>
          <Text variant="h1" align="center">
            Order Confirmed!
          </Text>
          <Text variant="caption" color="secondary">
            Order ID: {confirmation.orderId}
          </Text>

          <View style={checkoutStyles.badgeRow}>
            <View
              style={[
                checkoutStyles.statPill,
                { backgroundColor: theme.colors.primarySurface },
              ]}
            >
              <Text variant="caption" color="brand">
                +{confirmation.xpEarned} XP
              </Text>
            </View>
            <View
              style={[
                checkoutStyles.statPill,
                { backgroundColor: theme.colors.goldSurface },
              ]}
            >
              <Text variant="caption" color="gold">
                +{confirmation.coinsEarned} Coins
              </Text>
            </View>
            {confirmation.leveledUp ? (
              <View
                style={[
                  checkoutStyles.statPill,
                  { backgroundColor: theme.colors.successSurface },
                ]}
              >
                <Text variant="caption" color="success">
                  LEVEL {confirmation.newLevel} UNLOCKED!
                </Text>
              </View>
            ) : null}
          </View>

          <Text variant="body" color="secondary" align="center">
            {rewardIds.length > 0
              ? `You unlocked ${rewardIds.length} ${
                  rewardIds.length === 1 ? 'reward' : 'rewards'
                } in this order!`
              : 'Your order is placed and XP has been added to your collector profile.'}
          </Text>

          <Button
            label={
              rewardIds.length > 0 ? 'View rewards' : 'Open Reward Vault'
            }
            variant="gold"
            haptic="success"
            fullWidth
            onPress={() => {
              if (rewardIds.length > 0) {
                navigation.replace('RewardReveal', {
                  vaultRewardIds: rewardIds,
                });
              } else {
                navigation.replace('RewardVault');
              }
            }}
          />

          <Button
            label="Continue Shopping"
            variant="outline"
            fullWidth
            onPress={() =>
              navigation.navigate('MainTabs', { screen: 'BrowseTab' })
            }
          />
        </View>
      </SafeAreaView>
    );
  }

  if (paidItemCount === 0) {
    return (
      <SafeAreaView
        style={[
          checkoutStyles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <EmptyState
          iconText="🛒"
          title="Nothing to check out"
          description="Add items to your cart first to unlock shipping, scratch cards, and mystery boxes."
          actionLabel="Browse Drops"
          onAction={() =>
            navigation.navigate('MainTabs', { screen: 'BrowseTab' })
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[
        checkoutStyles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <ScrollView contentContainerStyle={checkoutStyles.scrollContent}>
        <View
          style={[
            checkoutStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={checkoutStyles.rowBetween}>
            <Text variant="h2">Delivery Address</Text>
            <View style={checkoutStyles.addressRow}>
              {MOCK_ADDRESSES.map(addr => {
                const active = addr.id === selectedAddressId;
                return (
                  <Pressable
                    key={addr.id}
                    onPress={() => {
                      triggerHaptic('light');
                      setSelectedAddressId(addr.id);
                    }}
                    style={[
                      checkoutStyles.chip,
                      {
                        backgroundColor: active
                          ? theme.colors.primarySurface
                          : theme.colors.surfaceElevated,
                        borderColor: active
                          ? theme.colors.primary
                          : theme.colors.border,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      color={active ? 'brand' : 'secondary'}
                    >
                      {addr.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Text variant="bodyBold">{selectedAddress.recipient}</Text>
          <Text variant="body" color="secondary">
            {selectedAddress.line1}, {selectedAddress.cityPin}
          </Text>
          <Text variant="caption" color="muted">
            {selectedAddress.phone}
          </Text>
        </View>

        <View
          style={[
            checkoutStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <CoinSlider
            maxCoins={maxRedeemableCoins}
            value={effectiveCoins}
            onChange={setCoinsApplied}
          />
        </View>

        <View
          style={[
            checkoutStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="h2">Apply Coupon</Text>
          <View style={checkoutStyles.couponList}>
            {availableCoupons.map(coupon => {
              const eligible = paidSubtotal >= coupon.minSubtotal;
              const selected = selectedCouponCode === coupon.code;
              return (
                <Pressable
                  key={coupon.code}
                  disabled={!eligible}
                  onPress={() => {
                    triggerHaptic('light');
                    setSelectedCouponCode(selected ? null : coupon.code);
                  }}
                  style={[
                    checkoutStyles.couponItem,
                    {
                      backgroundColor: selected
                        ? theme.colors.primarySurface
                        : theme.colors.surfaceElevated,
                      borderColor: selected
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                    !eligible && checkoutStyles.couponDisabled,
                  ]}
                >
                  <View>
                    <Text variant="bodyBold">{coupon.code}</Text>
                    <Text variant="caption" color="secondary">
                      {coupon.label}
                    </Text>
                  </View>
                  <Text
                    variant="caption"
                    color={selected ? 'brand' : 'secondary'}
                  >
                    {selected
                      ? 'APPLIED'
                      : `Save ${formatINR(coupon.discountAmount)}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            checkoutStyles.mysteryBanner,
            {
              backgroundColor:
                paidSubtotal >= MYSTERY_BOX_ORDER_THRESHOLD
                  ? theme.colors.goldSurface
                  : theme.colors.surfaceElevated,
              borderColor:
                paidSubtotal >= MYSTERY_BOX_ORDER_THRESHOLD
                  ? theme.colors.gold
                  : theme.colors.border,
            },
          ]}
        >
          <Text
            variant="bodyBold"
            color={
              paidSubtotal >= MYSTERY_BOX_ORDER_THRESHOLD ? 'gold' : 'secondary'
            }
          >
            {paidSubtotal >= MYSTERY_BOX_ORDER_THRESHOLD
              ? '🎁 Golden Mystery Box included with this order!'
              : `Add ${formatINR(
                  MYSTERY_BOX_ORDER_THRESHOLD - paidSubtotal,
                )} more to earn a Mystery Box`}
          </Text>
        </View>

        <View
          style={[
            checkoutStyles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text variant="h2">Price Breakdown</Text>
          <View style={checkoutStyles.rowBetween}>
            <Text variant="body" color="secondary">
              Subtotal ({paidItemCount} items)
            </Text>
            <Text variant="bodyBold">{formatINR(paidSubtotal)}</Text>
          </View>
          <View style={checkoutStyles.rowBetween}>
            <Text variant="body" color="secondary">
              Coupon Discount
            </Text>
            <Text variant="bodyBold" color="success">
              −{formatINR(couponDiscount)}
            </Text>
          </View>
          <View style={checkoutStyles.rowBetween}>
            <Text variant="body" color="secondary">
              Coins Redeemed
            </Text>
            <Text variant="bodyBold" color="gold">
              −{formatINR(effectiveCoins)}
            </Text>
          </View>
          <View style={checkoutStyles.rowBetween}>
            <Text variant="body" color="secondary">
              Express Shipping
            </Text>
            <Text
              variant="bodyBold"
              color={freeShipping ? 'success' : 'primary'}
            >
              {freeShipping ? 'FREE' : formatINR(SHIPPING_FEE)}
            </Text>
          </View>
          <View
            style={[
              checkoutStyles.divider,
              { backgroundColor: theme.colors.border },
            ]}
          />
          <View style={checkoutStyles.rowBetween}>
            <Text variant="h2">Payable Total</Text>
            <Text variant="h1">{formatINR(finalTotal)}</Text>
          </View>
        </View>

        <Pressable
          onPress={() => setSimulateFailure(prev => !prev)}
          style={checkoutStyles.rowBetween}
        >
          <Text variant="caption" color="muted">
            QA Toggle: Simulate payment decline
          </Text>
          <Text variant="caption" color={simulateFailure ? 'error' : 'muted'}>
            {simulateFailure ? 'ON' : 'OFF'}
          </Text>
        </Pressable>

        <Button
          label={`Pay ${formatINR(finalTotal)}`}
          onPress={handlePayNow}
          haptic="medium"
          fullWidth
        />
      </ScrollView>
    </SafeAreaView>
  );
}
